export type ProviderId =
  | 'Anthropic'
  | 'OpenAI'
  | 'Google(Gemini)'
  | 'Mistral'
  | 'DeepSeek'
  | 'Groq';

export interface ProviderCostInput {
  modelKey: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  /** Fraction 0..1 of input tokens that can hit prompt cache */
  cacheablePrefixShare: number;
  /** Fraction 0..1 of requests that can run via async batch API */
  batchableShare: number;
  /** Assumed fraction 0..1 of batchable requests that also hit cache */
  assumedBatchCacheShare: number;
  /** Fraction 0..1 of requests in DeepSeek peak hours (default 0.35) */
  peakShare?: number;
  /** Anthropic/OpenAI cache TTL choice */
  cacheTtl?: 'short' | 'long';
}

export interface ProviderCostBreakdown {
  monthlyCostUsd: number;
  standardInputUsd: number;
  cacheUsd: number;
  batchUsd: number;
  outputUsd: number;
  assumedBatchCacheShare: number;
  notes: string[];
}

export type ProviderCalculator = (input: ProviderCostInput) => ProviderCostBreakdown;

export const METERLINE_COMMITTED_DISCOUNT = 0.2;

export function applyMeterlineDiscount(monthlyCostUsd: number): number {
  return Number((monthlyCostUsd * (1 - METERLINE_COMMITTED_DISCOUNT)).toFixed(4));
}

function totalTokens(input: ProviderCostInput) {
  const inputTokens = input.requestsPerMonth * input.avgInputTokens;
  const outputTokens = input.requestsPerMonth * input.avgOutputTokens;
  return { inputTokens, outputTokens };
}

/**
 * Splits a workload into:
 * - batchReqs: batched requests
 * - syncReqs: synchronous requests
 * - syncCachedInputTokens / syncUncachedInputTokens
 * - batchCachedInputTokens / batchUncachedInputTokens
 */
function partitionTokens(input: ProviderCostInput) {
  const batchShare = Math.min(1, Math.max(0, input.batchableShare));
  const cacheShare = Math.min(1, Math.max(0, input.cacheablePrefixShare));
  const batchCacheShare = Math.min(1, Math.max(0, input.assumedBatchCacheShare));

  const syncReqs = input.requestsPerMonth * (1 - batchShare);
  const batchReqs = input.requestsPerMonth * batchShare;

  const syncInputTokens = syncReqs * input.avgInputTokens;
  const syncCachedInputTokens = syncInputTokens * cacheShare;
  const syncUncachedInputTokens = syncInputTokens - syncCachedInputTokens;

  const batchInputTokens = batchReqs * input.avgInputTokens;
  const batchCachedInputTokens = batchInputTokens * cacheShare * batchCacheShare;
  const batchUncachedInputTokens = batchInputTokens - batchCachedInputTokens;

  const syncOutputTokens = syncReqs * input.avgOutputTokens;
  const batchOutputTokens = batchReqs * input.avgOutputTokens;

  return {
    syncCachedInputTokens,
    syncUncachedInputTokens,
    batchCachedInputTokens,
    batchUncachedInputTokens,
    syncOutputTokens,
    batchOutputTokens,
  };
}

export const anthropicCalculator: ProviderCalculator = (input) => {
  const p = partitionTokens(input);
  const isLongHaiku = input.modelKey === 'claude-haiku-5-5' && input.avgInputTokens > 100_000;
  const longMult = isLongHaiku ? 5 : 1;

  const rates =
    input.modelKey === 'claude-fable-5-2'
      ? { inStd: 8, outStd: 40, write5m: 10, write1h: 16, read: 0.2, batchMult: 0.5, stackBatchCache: true }
      : input.modelKey === 'claude-sonnet-5-5'
        ? { inStd: 2, outStd: 10, write5m: 2.5, write1h: 4, read: 0.1, batchMult: 0.5, stackBatchCache: true }
        : {
            inStd: 0.1 * longMult,
            outStd: 0.5 * longMult,
            write5m: 0.125 * longMult,
            write1h: 0.2 * longMult,
            read: 0.01 * longMult,
            batchMult: 0.5,
            stackBatchCache: true,
          };

  const writeRate = input.cacheTtl === 'long' ? rates.write1h : rates.write5m;
  const batchCacheMult = rates.stackBatchCache ? rates.batchMult : 1;

  const standardInputUsd = (p.syncUncachedInputTokens / 1e6) * rates.inStd;
  const cacheUsd =
    (p.syncCachedInputTokens / 1e6) * ((writeRate + rates.read) / 2);
  const batchUsd =
    ((p.batchUncachedInputTokens / 1e6) * rates.inStd * rates.batchMult) +
    ((p.batchCachedInputTokens / 1e6) * ((writeRate + rates.read) / 2) * batchCacheMult);
  const outputUsd =
    ((p.syncOutputTokens / 1e6) * rates.outStd) +
    ((p.batchOutputTokens / 1e6) * rates.outStd * rates.batchMult);

  return {
    monthlyCostUsd: standardInputUsd + cacheUsd + batchUsd + outputUsd,
    standardInputUsd,
    cacheUsd,
    batchUsd,
    outputUsd,
    assumedBatchCacheShare: input.assumedBatchCacheShare,
    notes: ['Anthropic 50% batch discount; amortized write/read cache approximation'],
  };
};

export const openaiCalculator: ProviderCalculator = (input) => {
  const p = partitionTokens(input);
  const isLong = input.avgInputTokens > 272_000;

  const table =
    input.modelKey === 'gpt-6-2-sol'
      ? {
          inStd: isLong ? 4 : 2,
          outStd: isLong ? 15 : 10,
          write: isLong ? 5 : 2.5,
          read: isLong ? 0.2 : 0.1,
        }
      : input.modelKey === 'gpt-6-luna'
        ? {
            inStd: isLong ? 0.2 : 0.1,
            outStd: isLong ? 0.75 : 0.5,
            write: isLong ? 0.25 : 0.125,
            read: isLong ? 0.02 : 0.01,
          }
        : {
            inStd: isLong ? 16 : 8,
            outStd: isLong ? 60 : 40,
            write: isLong ? 20 : 10,
            read: isLong ? 0.8 : 0.4,
          };

  const batchMult = 0.5;
  const standardInputUsd = (p.syncUncachedInputTokens / 1e6) * table.inStd;
  const cacheUsd = (p.syncCachedInputTokens / 1e6) * ((table.write + table.read) / 2);
  const batchUsd =
    ((p.batchUncachedInputTokens / 1e6) * table.inStd * batchMult) +
    ((p.batchCachedInputTokens / 1e6) * ((table.write + table.read) / 2) * batchMult);
  const outputUsd =
    ((p.syncOutputTokens / 1e6) * table.outStd) +
    ((p.batchOutputTokens / 1e6) * table.outStd * batchMult);

  return {
    monthlyCostUsd: standardInputUsd + cacheUsd + batchUsd + outputUsd,
    standardInputUsd,
    cacheUsd,
    batchUsd,
    outputUsd,
    assumedBatchCacheShare: input.assumedBatchCacheShare,
    notes: [isLong ? 'OpenAI Long (>272K) tier' : 'OpenAI Short (<=272K) tier'],
  };
};

export const geminiCalculator: ProviderCalculator = (input) => {
  const p = partitionTokens(input);
  const isFlashLite = input.modelKey === 'gemini-3-5-flash-lite';
  const isHydrogen = input.modelKey === 'gemini-4-hydrogen';

  const inStd = isFlashLite ? 0.3 : isHydrogen ? 1.5 : 4;
  const outStd = isFlashLite ? 2.5 : isHydrogen ? 7.5 : 20;
  const readRate = isFlashLite ? 0.03 : isHydrogen ? 0.075 : 0.15;
  const writeRate = isFlashLite ? 1.0 : 0; // implicit caching has $0 write surcharge on Carbon/Hydrogen
  const batchIn = isFlashLite ? 0.15 : isHydrogen ? 0.75 : 1.5;
  const batchOut = isFlashLite ? 1.25 : isHydrogen ? 3.75 : 7.5;
  const batchRead = isFlashLite ? 0.015 : isHydrogen ? 0.0375 : 0.075;

  const standardInputUsd = (p.syncUncachedInputTokens / 1e6) * inStd;
  const cacheUsd = (p.syncCachedInputTokens / 1e6) * (readRate + writeRate * 0.1);
  const batchUsd =
    ((p.batchUncachedInputTokens / 1e6) * batchIn) +
    ((p.batchCachedInputTokens / 1e6) * (batchRead + writeRate * 0.05));
  const outputUsd =
    ((p.syncOutputTokens / 1e6) * outStd) +
    ((p.batchOutputTokens / 1e6) * batchOut);

  return {
    monthlyCostUsd: standardInputUsd + cacheUsd + batchUsd + outputUsd,
    standardInputUsd,
    cacheUsd,
    batchUsd,
    outputUsd,
    assumedBatchCacheShare: input.assumedBatchCacheShare,
    notes: ['Gemini implicit/context caching rules applied'],
  };
};

export const mistralCalculator: ProviderCalculator = (input) => {
  const p = partitionTokens(input);
  const isSmall = input.modelKey === 'mistral-small-4';
  const isNano = input.modelKey === 'mistral-5-nano';

  const inStd = isNano ? 0.105 : isSmall ? 0.15 : 0.7;
  const outStd = isNano ? 0.3 : isSmall ? 0.6 : 2.1;
  const readRate = isNano ? 0.0125 : isSmall ? inStd : 0.07;

  const standardInputUsd = (p.syncUncachedInputTokens / 1e6) * inStd;
  const cacheUsd = (p.syncCachedInputTokens / 1e6) * readRate;
  const batchUsd =
    ((p.batchUncachedInputTokens / 1e6) * inStd * 0.5) +
    ((p.batchCachedInputTokens / 1e6) * readRate * 0.5);
  const outputUsd =
    ((p.syncOutputTokens / 1e6) * outStd) +
    ((p.batchOutputTokens / 1e6) * outStd * 0.5);

  return {
    monthlyCostUsd: standardInputUsd + cacheUsd + batchUsd + outputUsd,
    standardInputUsd,
    cacheUsd,
    batchUsd,
    outputUsd,
    assumedBatchCacheShare: input.assumedBatchCacheShare,
    notes: [isSmall ? 'Mistral Small 4 has no published cache discount' : 'Mistral 50% batch discount'],
  };
};

export const deepseekCalculator: ProviderCalculator = (input) => {
  const p = partitionTokens(input);
  const peak = Math.min(1, Math.max(0, input.peakShare ?? 0.35));
  const offPeak = 1 - peak;
  const isPro = input.modelKey === 'deepseek-v4-pro';

  const inMiss = isPro ? 0.66 * offPeak + 1.32 * peak : 0.15 * offPeak + 0.3 * peak;
  const inHit = isPro ? 0.022 * offPeak + 0.044 * peak : 0.003 * offPeak + 0.006 * peak;
  const outRate = isPro ? 1.98 * offPeak + 3.96 * peak : 0.6 * offPeak + 1.2 * peak;

  // DeepSeek has no published Batch API discount; treat batchable share as standard/off-peak weighted
  const standardInputUsd = (p.syncUncachedInputTokens / 1e6) * inMiss;
  const cacheUsd = (p.syncCachedInputTokens / 1e6) * inHit;
  const batchUsd =
    ((p.batchUncachedInputTokens / 1e6) * inMiss) +
    ((p.batchCachedInputTokens / 1e6) * inHit);
  const outputUsd = ((p.syncOutputTokens + p.batchOutputTokens) / 1e6) * outRate;

  return {
    monthlyCostUsd: standardInputUsd + cacheUsd + batchUsd + outputUsd,
    standardInputUsd,
    cacheUsd,
    batchUsd,
    outputUsd,
    assumedBatchCacheShare: input.assumedBatchCacheShare,
    notes: ['DeepSeek peak/off-peak blend; no published Batch API discount'],
  };
};

export const groqCalculator: ProviderCalculator = (input) => {
  const p = partitionTokens(input);
  const isQwen = input.modelKey === 'qwen-qwen3-8-27b';
  const isSmall = input.modelKey === 'openai-gpt-oss-20b';

  const inStd = isQwen ? 0.8 : isSmall ? 0.17 : 0.33;
  const outStd = isQwen ? 4.0 : isSmall ? 0.36 : 0.71;
  const cacheRead = isQwen ? inStd : isSmall ? 0.09 : 0.17;

  const standardInputUsd = (p.syncUncachedInputTokens / 1e6) * inStd;
  const cacheUsd = (p.syncCachedInputTokens / 1e6) * cacheRead;
  // Groq Batch (50% off) does NOT stack with prompt caching
  const batchUsd = ((p.batchUncachedInputTokens + p.batchCachedInputTokens) / 1e6) * inStd * 0.5;
  const outputUsd =
    ((p.syncOutputTokens / 1e6) * outStd) +
    ((p.batchOutputTokens / 1e6) * outStd * 0.5);

  return {
    monthlyCostUsd: standardInputUsd + cacheUsd + batchUsd + outputUsd,
    standardInputUsd,
    cacheUsd,
    batchUsd,
    outputUsd,
    assumedBatchCacheShare: input.assumedBatchCacheShare,
    notes: [
      isQwen
        ? 'Qwen3.8-27B has no published cache/batch discount'
        : 'Groq Batch (50% off) does not stack with prompt caching',
    ],
  };
};

export const PROVIDER_CALCULATORS: Record<ProviderId, ProviderCalculator> = {
  Anthropic: anthropicCalculator,
  OpenAI: openaiCalculator,
  "Google(Gemini)": geminiCalculator,
  Mistral: mistralCalculator,
  DeepSeek: deepseekCalculator,
  Groq: groqCalculator,
};

// Keep unused-helper lint happy if you inspect totalTokens in tests
export { totalTokens };
