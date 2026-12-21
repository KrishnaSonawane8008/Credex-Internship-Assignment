import { SupabaseClient } from '@supabase/supabase-js';
import {
  applyMeterlineDiscount,
  PROVIDER_CALCULATORS,
  ProviderCostBreakdown,
  ProviderId,
} from './providerCalculators';

export type TaskType =
  | 'chat'
  | 'classification/extraction'
  | 'summarisation'
  | 'code generation'
  | 'RAG/Q&A'
  | 'agentic/multi-step';

export type QualityRequirement =
  | 'must stay frontier'
  | 'good enough is fine'
  | 'cheapest that works';

export interface CalculateRequestPayload {
  currentProvider: string;
  currentModel: string;
  requestsPerMonth: string | number;
  avgInputTokens: string | number;
  avgOutputTokens: string | number;
  currentMonthlySpend: string | number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: string | number;
  batchablePct: string | number;
}

export interface ModelQualityRow {
  id: string;
  provider: ProviderId;
  model_key: string;
  model_name: string;
  model_tier: 'Frontier' | 'Mid-Tier' | 'Cheapest';
  chat_quality: number;
  classification_quality: number;
  summarization_quality: number;
  code_gen_quality: number;
  rag_qna_quality: number;
  agentic_quality: number;
}

export interface CombinationOption {
  baseModel: ModelQualityRow;
  routerModel: ModelQualityRow;
  routableShare: number;
  baseRequests: number;
  routedRequests: number;
  baseCost: ProviderCostBreakdown;
  routerCost: ProviderCostBreakdown;
  combinedMonthlyCostUsd: number;
  meterlineCommittedMonthlyCostUsd: number;
}

export interface CalculateResult {
  normalizedInput: {
    requestsPerMonth: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    cacheablePrefixShare: number;
    batchableShare: number;
    routableShare: number;
    currentMonthlySpendUsd?: number;
  };
  topThreeCombinations: CombinationOption[];
}

const ROUTABLE_SHARE_BY_TASK: Record<TaskType, number> = {
  'classification/extraction': 0.5,
  'summarisation': 0.3,
  'chat': 0.25,
  'RAG/Q&A': 0.25,
  'code generation': 0.15,
  'agentic/multi-step': 0.1,
};

const ASSUMED_BATCH_CACHE_SHARE_BY_TASK: Record<TaskType, number> = {
  'classification/extraction': 0.7,
  'summarisation': 0.6,
  'RAG/Q&A': 0.6,
  'chat': 0.4,
  'code generation': 0.35,
  'agentic/multi-step': 0.3,
};

export class CostOptimizerEngine {
  constructor(private readonly supabase: SupabaseClient) {}

  private getTaskQualityScore(model: ModelQualityRow, taskType: TaskType): number {
    switch (taskType) {
      case 'chat':
        return Number(model.chat_quality);
      case 'classification/extraction':
        return Number(model.classification_quality);
      case 'summarisation':
        return Number(model.summarization_quality);
      case 'code generation':
        return Number(model.code_gen_quality);
      case 'RAG/Q&A':
        return Number(model.rag_qna_quality);
      case 'agentic/multi-step':
        return Number(model.agentic_quality);
    }
  }

  private async fetchEligibleModels(
    taskType: TaskType,
    qualityRequirement: QualityRequirement
  ): Promise<{ baseCandidates: ModelQualityRow[]; routerCandidates: ModelQualityRow[] }> {
    const { data, error } = await this.supabase.from('model_qualities').select('*');
    if (error) {
      throw new Error(`Failed to fetch model_quality from Supabase: ${error.message}`);
    }

    const rows = (data ?? []) as ModelQualityRow[];
    const minScore =
      qualityRequirement === 'must stay frontier'
        ? 8.5
        : qualityRequirement === 'good enough is fine'
          ? 6.0
          : 0;

    const baseCandidates = rows.filter((row) => {
      const score = this.getTaskQualityScore(row, taskType);
      if (score < minScore) return false;
      if (qualityRequirement === 'must stay frontier') {
        return row.model_tier === 'Frontier';
      }
      return true;
    });

    const routerCandidates = rows.filter((row) => {
      const score = this.getTaskQualityScore(row, taskType);
      return row.model_tier === 'Cheapest' && score >= 2.5;
    });

    return {
      baseCandidates: baseCandidates.length > 0 ? baseCandidates : rows,
      routerCandidates: routerCandidates.length > 0 ? routerCandidates : rows,
    };
  }

  private calculateRoutableShare(
    taskType: TaskType,
    qualityRequirement: QualityRequirement
  ): number {
    const baseShare = ROUTABLE_SHARE_BY_TASK[taskType];
    if (qualityRequirement === 'must stay frontier') {
      return Number((baseShare * 0.5).toFixed(2));
    }
    return baseShare;
  }

  private calculateAssumedBatchCacheShare(
    taskType: TaskType,
    cacheablePrefixShare: number
  ): number {
    if (cacheablePrefixShare <= 0) return 0;
    return ASSUMED_BATCH_CACHE_SHARE_BY_TASK[taskType];
  }

  private scoreModelCost(
    model: ModelQualityRow, //model quality info from supabase
    requestsPerMonth: number, //total num of requests per month
    avgInputTokens: number, //avg input tokens per request
    avgOutputTokens: number, //avg output tokens per request
    cacheablePrefixShare: number, //percent of prompts that can be cached
    batchableShare: number, //percent of total monthly requests that are be batched
    assumedBatchCacheShare: number //assumed percent of prompts from batched requests that can be cached
  ): ProviderCostBreakdown {
    const calc = PROVIDER_CALCULATORS[model.provider];
    return calc({
      modelKey: model.model_key,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens,
      cacheablePrefixShare,
      batchableShare,
      assumedBatchCacheShare,
    });
  }

  public async optimize(payload: CalculateRequestPayload): Promise<CalculateResult> {
    const requestsPerMonth = Math.max(0, Number(payload.requestsPerMonth) || 0);
    const avgInputTokens = Math.max(0, Number(payload.avgInputTokens) || 0);
    const avgOutputTokens = Math.max(0, Number(payload.avgOutputTokens) || 0);
    const cacheablePrefixShare = Math.min(
      1,
      Math.max(0, (Number(payload.repeatedPrefixPct) || 0) / 100)
    );
    const batchableShare = Math.min(
      1,
      Math.max(0, (Number(payload.batchablePct) || 0) / 100)
    );
    const currentMonthlySpendUsd =
      payload.currentMonthlySpend !== undefined && payload.currentMonthlySpend !== ''
        ? Math.max(0, Number(payload.currentMonthlySpend) || 0)
        : undefined;

    const routableShare = this.calculateRoutableShare(
      payload.taskType,
      payload.qualityRequirement
    );
    const assumedBatchCacheShare = this.calculateAssumedBatchCacheShare(
      payload.taskType,
      cacheablePrefixShare
    );

    const { baseCandidates, routerCandidates } = await this.fetchEligibleModels(
      payload.taskType,
      payload.qualityRequirement
    );

    const baseRequests = requestsPerMonth * (1 - routableShare);
    const routedRequests = requestsPerMonth * routableShare;

    const combinations: CombinationOption[] = [];

    for (const baseModel of baseCandidates) {
      const baseCost = this.scoreModelCost(
        baseModel,
        baseRequests,
        avgInputTokens,
        avgOutputTokens,
        cacheablePrefixShare,
        batchableShare,
        assumedBatchCacheShare
      );

      for (const routerModel of routerCandidates) {
        const routerCost = this.scoreModelCost(
          routerModel,
          routedRequests,
          avgInputTokens,
          avgOutputTokens,
          cacheablePrefixShare,
          batchableShare,
          assumedBatchCacheShare
        );

        const combinedMonthlyCostUsd = Number(
          (baseCost.monthlyCostUsd + routerCost.monthlyCostUsd).toFixed(4)
        );

        combinations.push({
          baseModel,
          routerModel,
          routableShare,
          baseRequests,
          routedRequests,
          baseCost,
          routerCost,
          combinedMonthlyCostUsd,
          meterlineCommittedMonthlyCostUsd: applyMeterlineDiscount(combinedMonthlyCostUsd),
        });
      }
    }

    combinations.sort((a, b) => a.combinedMonthlyCostUsd - b.combinedMonthlyCostUsd);

    return {
      normalizedInput: {
        requestsPerMonth,
        avgInputTokens,
        avgOutputTokens,
        cacheablePrefixShare,
        batchableShare,
        routableShare,
        currentMonthlySpendUsd,
      },
      topThreeCombinations: combinations.slice(0, 3),
    };
  }
}
