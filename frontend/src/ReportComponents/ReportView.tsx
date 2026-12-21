import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Database,
  Layers,
  Percent,
  Route,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export type TaskType =
  | "chat"
  | "classification/extraction"
  | "summarisation"
  | "code generation"
  | "RAG/Q&A"
  | "agentic/multi-step";

export type QualityRequirement =
  | "must stay frontier"
  | "good enough is fine"
  | "cheapest that works";

export type ProviderId = string;

export interface ModelQualityRow {
  id: string | number;
  provider: ProviderId;
  model_key: string;
  model_name: string;
  model_tier: "Frontier" | "Mid-Tier" | "Cheapest" | string;
  chat_quality: number;
  classification_quality: number;
  summarization_quality: number;
  code_gen_quality: number;
  rag_qna_quality: number;
  agentic_quality: number;
}

export interface ProviderCostBreakdown {
  monthlyCostUsd: number;
  standardInputUsd: number;
  cacheUsd: number;
  batchUsd: number;
  outputUsd: number;
  assumedBatchCacheShare: number;
  notes?: string[];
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

interface ReportViewProps {
  report: CalculateResult;
  taskType?: TaskType;
  /** Optional callback for saving report / booking Meterline call */
  onSaveReport?: () => void;
  onBookCall?: () => void;
}

function formatUsd(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "$0.00";
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function formatInt(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Math.round(value).toLocaleString("en-US");
}

function formatPct(share: number): string {
  if (!Number.isFinite(share)) return "0%";
  return `${(share * 100).toFixed((share * 100) % 1 === 0 ? 0 : 1)}%`;
}

function getTaskQuality(model: ModelQualityRow, taskType?: TaskType): number {
  switch (taskType) {
    case "classification/extraction":
      return model.classification_quality;
    case "summarisation":
      return model.summarization_quality;
    case "code generation":
      return model.code_gen_quality;
    case "RAG/Q&A":
      return model.rag_qna_quality;
    case "agentic/multi-step":
      return model.agentic_quality;
    case "chat":
    default:
      return model.chat_quality;
  }
}

const ReportView: React.FC<ReportViewProps> = ({
  report,
  taskType,
  onSaveReport,
  onBookCall,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const combinations = report.topThreeCombinations ?? [];
  const active = combinations[selectedIdx] ?? combinations[0];
  const input = report.normalizedInput;

  const metrics = useMemo(() => {
    if (!active) return null;

    const currentSpend = input.currentMonthlySpendUsd ?? 0;
    const optimizedSpend = active.combinedMonthlyCostUsd;
    const committedSpend = active.meterlineCommittedMonthlyCostUsd;

    const rawMonthlySavingsVsCurrent = currentSpend - optimizedSpend;
    const meterlineDiscountSavings = Math.max(0, optimizedSpend - committedSpend);
    const rawTotalMonthlySavingsWithMeterline = currentSpend - committedSpend;

    const monthlySavingsVsCurrent = Math.max(0, rawMonthlySavingsVsCurrent);
    const totalMonthlySavingsWithMeterline = Math.max(
      0,
      rawTotalMonthlySavingsWithMeterline
    );
    const annualSavings = totalMonthlySavingsWithMeterline * 12;

    const hasNoRealSavings =
      currentSpend <= 0 || rawTotalMonthlySavingsWithMeterline <= 0;
    const isLowSavings =
      !hasNoRealSavings && totalMonthlySavingsWithMeterline < 50;
    const isHighSavings = totalMonthlySavingsWithMeterline > 1000;

    const baseCacheableRequests = Math.round(
      active.baseRequests * input.cacheablePrefixShare
    );
    const routedCacheableRequests = Math.round(
      active.routedRequests * input.cacheablePrefixShare
    );
    const totalCacheableRequests = baseCacheableRequests + routedCacheableRequests;

    const baseBatchableRequests = Math.round(
      active.baseRequests * input.batchableShare
    );
    const routedBatchableRequests = Math.round(
      active.routedRequests * input.batchableShare
    );
    const totalBatchableRequests = baseBatchableRequests + routedBatchableRequests;

    const combinedStandardInput =
      active.baseCost.standardInputUsd + active.routerCost.standardInputUsd;
    const combinedOutput =
      active.baseCost.outputUsd + active.routerCost.outputUsd;
    const combinedCache = active.baseCost.cacheUsd + active.routerCost.cacheUsd;
    const combinedBatch = active.baseCost.batchUsd + active.routerCost.batchUsd;

    const routerShareOfSpend =
      optimizedSpend > 0 ? active.routerCost.monthlyCostUsd / optimizedSpend : 0;

    const cacheShareOfInput =
      active.baseCost.assumedBatchCacheShare || input.cacheablePrefixShare;
    const impliedFullCacheInput =
      (combinedStandardInput + combinedCache) *
      Math.min(1, input.cacheablePrefixShare + cacheShareOfInput * 0.25);
    const estimatedCacheSavings = Math.max(
      0,
      impliedFullCacheInput - combinedCache
    );

    const estimatedBatchSavings = Math.max(0, combinedBatch * 0.5);

    const allBaseEstimatedSpend =
      active.routedRequests > 0 && active.baseRequests > 0
        ? active.baseCost.monthlyCostUsd *
          (input.requestsPerMonth / active.baseRequests)
        : optimizedSpend;
    const routingSavings = Math.max(0, allBaseEstimatedSpend - optimizedSpend);

    const downgradeAndStackSavings = hasNoRealSavings
      ? 0
      : Math.max(
          0,
          rawMonthlySavingsVsCurrent -
            estimatedCacheSavings -
            estimatedBatchSavings -
            routingSavings
        );

    const levers = [
      {
        label: "Model downgrade & stack",
        amount: downgradeAndStackSavings,
        color: "bg-emerald-400",
        note: hasNoRealSavings
          ? "No savings above current spend for this option"
          : `Moved off current spend (${formatUsd(currentSpend)}) onto ${active.baseModel.model_name}`,
      },
      {
        label: "Prompt caching",
        amount: hasNoRealSavings ? 0 : estimatedCacheSavings,
        color: "bg-teal-400",
        note: `~${formatInt(totalCacheableRequests)} reqs/mo with ${formatPct(input.cacheablePrefixShare)} repeated prefix`,
      },
      {
        label: "Batch pricing (24h)",
        amount: hasNoRealSavings ? 0 : estimatedBatchSavings,
        color: "bg-cyan-400",
        note: `~${formatInt(totalBatchableRequests)} reqs/mo (${formatPct(input.batchableShare)} batchable)`,
      },
      {
        label: "Smart routing",
        amount: hasNoRealSavings ? 0 : routingSavings,
        color: "bg-sky-400",
        note: `${formatInt(active.routedRequests)} reqs/mo (${formatPct(active.routableShare)}) to ${active.routerModel.model_name}`,
      },
      {
        label: "Meterline committed (20%)",
        amount: meterlineDiscountSavings,
        color: "bg-amber-400",
        note: `${formatUsd(optimizedSpend)} → ${formatUsd(committedSpend)}/mo (list-to-committed delta)`,
      },
    ];

    const maxLever = Math.max(...levers.map((l) => l.amount), 1);

    return {
      currentSpend,
      optimizedSpend,
      committedSpend,
      monthlySavingsVsCurrent,
      meterlineDiscountSavings,
      totalMonthlySavingsWithMeterline,
      annualSavings,
      hasNoRealSavings,
      isLowSavings,
      isHighSavings,
      baseCacheableRequests,
      routedCacheableRequests,
      totalCacheableRequests,
      baseBatchableRequests,
      routedBatchableRequests,
      totalBatchableRequests,
      combinedStandardInput,
      combinedOutput,
      combinedCache,
      combinedBatch,
      routerShareOfSpend,
      levers,
      maxLever,
    };
  }, [active, input]);

  if (!active || !metrics) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
        No combinations returned in this report.
      </div>
    );
  }

  const uniqueNotes = Array.from(
    new Set([
      ...(active.baseCost.notes ?? []),
      ...(active.routerCost.notes ?? []),
    ])
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8 text-slate-100">
      {/* Combination Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Optimization Report
          </p>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            {active.baseModel.model_name} + {active.routerModel.model_name}
          </h1>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Top 3 combinations"
        >
          {combinations.map((combo, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={`${combo.baseModel.model_key}-${combo.routerModel.model_key}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedIdx(idx)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  isSelected
                    ? "border-emerald-500/70 bg-emerald-500/15 text-emerald-200"
                    : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="font-semibold">Option #{idx + 1}</div>
                <div className="text-[11px] text-slate-400">
                  {formatUsd(combo.meterlineCommittedMonthlyCostUsd)}/mo committed
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Honesty / High-Savings Callout */}
      {metrics.hasNoRealSavings ? (
        <div
          role="status"
          className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-100"
        >
          <span className="font-semibold text-amber-300">
            No savings projected:
          </span>{" "}
          Your current spend ({formatUsd(metrics.currentSpend)}/mo) is already at
          or below this combination&apos;s estimated cost (
          {formatUsd(metrics.committedSpend)}/mo committed,{" "}
          {formatUsd(metrics.optimizedSpend)}/mo list). We won&apos;t manufacture
          savings—double-check your spend/token inputs or sign up for price-drop
          alerts instead.
        </div>
      ) : metrics.isLowSavings ? (
        <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-4 text-sm text-slate-300">
          <span className="font-semibold text-white">Already fairly lean:</span>{" "}
          Estimated monthly savings are under $50/mo (
          {formatUsd(metrics.totalMonthlySavingsWithMeterline)}/mo). Consider
          signing up for price-drop alerts instead of migrating models right now.
        </div>
      ) : metrics.isHighSavings ? (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div className="text-sm">
              <p className="font-semibold text-emerald-200">
                High-savings opportunity (
                {formatUsd(metrics.totalMonthlySavingsWithMeterline)}/mo)
              </p>
              <p className="text-slate-300">
                Meterline committed capacity unlocks an extra{" "}
                {formatUsd(metrics.meterlineDiscountSavings)}/mo on top of model
                &amp; routing optimizations.
              </p>
            </div>
          </div>
          {onBookCall && (
            <button
              type="button"
              onClick={onBookCall}
              className="shrink-0 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Talk to Meterline
            </button>
          )}
        </div>
      ) : null}

      {/* Headline KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Current monthly spend</p>
          <p className="mt-1 text-2xl font-bold text-white">
            {formatUsd(metrics.currentSpend)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatInt(input.requestsPerMonth)} reqs/mo
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Optimized (list / combined)</p>
          <p className="mt-1 text-2xl font-bold text-emerald-300">
            {formatUsd(metrics.optimizedSpend)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Before Meterline 20% commit
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Meterline committed spend</p>
          <p className="mt-1 text-2xl font-bold text-amber-300">
            {formatUsd(metrics.committedSpend)}
          </p>
          <p className="mt-1 text-xs text-emerald-400">
            {formatUsd(metrics.meterlineDiscountSavings)}/mo commit delta
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Projected annual savings</p>
          <p className="mt-1 text-2xl font-bold text-white">
            {formatUsd(metrics.annualSavings)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.hasNoRealSavings
              ? "No net savings vs current spend"
              : `${formatUsd(metrics.totalMonthlySavingsWithMeterline)}/mo total`}
          </p>
        </div>
      </div>

      {/* Traffic Split: Base vs Routed + Caching & Batching */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="mb-4 flex items-center gap-2">
            <Route className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-white">
              Request Routing &amp; Savings
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div>
                <p className="font-medium text-white">
                  Base model: {active.baseModel.model_name}
                </p>
                <p className="text-xs text-slate-400">
                  {active.baseModel.provider} · {active.baseModel.model_tier} ·{" "}
                  {formatInt(active.baseRequests)} reqs (
                  {formatPct(1 - active.routableShare)})
                </p>
              </div>
              <span className="font-semibold text-slate-200">
                {formatUsd(active.baseCost.monthlyCostUsd)}/mo
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div>
                <p className="font-medium text-white">
                  Router model: {active.routerModel.model_name}
                </p>
                <p className="text-xs text-slate-400">
                  {active.routerModel.provider} · {active.routerModel.model_tier}{" "}
                  · {formatInt(active.routedRequests)} reqs (
                  {formatPct(active.routableShare)})
                </p>
              </div>
              <span className="font-semibold text-sky-300">
                {formatUsd(active.routerCost.monthlyCostUsd)}/mo
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
              <span>Router share of optimized spend</span>
              <span className="font-semibold text-white">
                {formatPct(metrics.routerShareOfSpend)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="mb-4 flex items-center gap-2">
            <Database className="h-4 w-4 text-teal-400" />
            <h2 className="text-sm font-semibold text-white">
              Prompt Caching &amp; Batching Volumes
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <p className="text-xs text-slate-400">Cached requests / mo</p>
              <p className="mt-1 text-lg font-bold text-teal-300">
                {formatInt(metrics.totalCacheableRequests)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Base: {formatInt(metrics.baseCacheableRequests)} · Router:{" "}
                {formatInt(metrics.routedCacheableRequests)}
              </p>
              <p className="mt-2 text-xs text-slate-300">
                Cache line cost: {formatUsd(metrics.combinedCache, 4)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <p className="text-xs text-slate-400">Batchable (24h) reqs / mo</p>
              <p className="mt-1 text-lg font-bold text-cyan-300">
                {formatInt(metrics.totalBatchableRequests)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Base: {formatInt(metrics.baseBatchableRequests)} · Router:{" "}
                {formatInt(metrics.routedBatchableRequests)}
              </p>
              <p className="mt-2 text-xs text-slate-300">
                Batch line cost: {formatUsd(metrics.combinedBatch, 4)}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs text-slate-400">
            <span>
              Avg tokens: {formatInt(input.avgInputTokens)} in /{" "}
              {formatInt(input.avgOutputTokens)} out
            </span>
            <span>
              Prefix: {formatPct(input.cacheablePrefixShare)} · Batch:{" "}
              {formatPct(input.batchableShare)}
            </span>
          </div>
        </div>
      </div>

      {/* Savings Levers Chart */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">
              Savings Contribution by Lever
            </h2>
          </div>
          <span className="text-xs text-slate-400">Monthly USD impact</span>
        </div>

        {metrics.hasNoRealSavings && (
          <p className="mb-4 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs text-slate-400">
            Net savings levers are zeroed because this option does not beat your
            reported monthly spend. Only the Meterline list-to-committed delta is
            shown below.
          </p>
        )}

        <div className="space-y-3.5">
          {metrics.levers.map((lever) => {
            const widthPct =
              lever.amount <= 0
                ? 0
                : Math.max(2, Math.min(100, (lever.amount / metrics.maxLever) * 100));
            return (
              <div key={lever.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{lever.label}</span>
                  <span className="font-semibold text-white">
                    {formatUsd(lever.amount)}/mo
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${lever.color}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">{lever.note}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cost Component Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
        <div className="border-b border-slate-800 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-white">
            Cost Breakdown by Component
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Component</th>
                <th className="px-5 py-3 font-medium">
                  Base ({active.baseModel.model_key})
                </th>
                <th className="px-5 py-3 font-medium">
                  Router ({active.routerModel.model_key})
                </th>
                <th className="px-5 py-3 font-medium">Combined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              <tr>
                <td className="px-5 py-3">Standard input</td>
                <td className="px-5 py-3">
                  {formatUsd(active.baseCost.standardInputUsd, 4)}
                </td>
                <td className="px-5 py-3">
                  {formatUsd(active.routerCost.standardInputUsd, 4)}
                </td>
                <td className="px-5 py-3 font-medium">
                  {formatUsd(metrics.combinedStandardInput, 4)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3">Prompt cache</td>
                <td className="px-5 py-3">
                  {formatUsd(active.baseCost.cacheUsd, 4)}
                </td>
                <td className="px-5 py-3">
                  {formatUsd(active.routerCost.cacheUsd, 4)}
                </td>
                <td className="px-5 py-3 font-medium">
                  {formatUsd(metrics.combinedCache, 4)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3">Batch</td>
                <td className="px-5 py-3">
                  {formatUsd(active.baseCost.batchUsd, 4)}
                </td>
                <td className="px-5 py-3">
                  {formatUsd(active.routerCost.batchUsd, 4)}
                </td>
                <td className="px-5 py-3 font-medium">
                  {formatUsd(metrics.combinedBatch, 4)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3">Output</td>
                <td className="px-5 py-3">
                  {formatUsd(active.baseCost.outputUsd, 4)}
                </td>
                <td className="px-5 py-3">
                  {formatUsd(active.routerCost.outputUsd, 4)}
                </td>
                <td className="px-5 py-3 font-medium">
                  {formatUsd(metrics.combinedOutput, 4)}
                </td>
              </tr>
              <tr className="bg-slate-950/50 font-semibold text-white">
                <td className="px-5 py-3">Monthly total</td>
                <td className="px-5 py-3">
                  {formatUsd(active.baseCost.monthlyCostUsd, 2)}
                </td>
                <td className="px-5 py-3">
                  {formatUsd(active.routerCost.monthlyCostUsd, 2)}
                </td>
                <td className="px-5 py-3 text-emerald-300">
                  {formatUsd(active.combinedMonthlyCostUsd, 2)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Top 3 Comparison Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {combinations.map((combo, idx) => {
          const baseScore = getTaskQuality(combo.baseModel, taskType);
          const routerScore = getTaskQuality(combo.routerModel, taskType);
          return (
            <div
              key={`card-${idx}`}
              onClick={() => setSelectedIdx(idx)}
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                idx === selectedIdx
                  ? "border-emerald-500/70 bg-slate-900"
                  : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-400">
                  Rank #{idx + 1}
                </span>
                <span className="text-slate-400">
                  <Percent className="mr-0.5 inline h-3 w-3" />
                  20% commit
                </span>
              </div>

              <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-white">
                <span className="truncate">{combo.baseModel.model_name}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span className="truncate text-sky-300">
                  {combo.routerModel.model_name}
                </span>
              </div>

              <p className="mt-2 text-lg font-bold text-white">
                {formatUsd(combo.meterlineCommittedMonthlyCostUsd)}
                <span className="text-xs font-normal text-slate-400">
                  {" "}
                  / mo committed
                </span>
              </p>

              <p className="mt-1 text-xs text-slate-400">
                List combined: {formatUsd(combo.combinedMonthlyCostUsd)}/mo
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Quality ({taskType ?? "chat"}): Base {baseScore} · Router{" "}
                {routerScore}
              </p>
            </div>
          );
        })}
      </div>

      {/* Notes & Save CTA */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 sm:flex-row sm:items-center">
        <div className="space-y-1 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 font-medium text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            Provider &amp; pricing notes
          </div>
          {uniqueNotes.length > 0 ? (
            <p>{uniqueNotes.join(" · ")}</p>
          ) : (
            <p>
              Assumed batch/cache share:{" "}
              {formatPct(active.baseCost.assumedBatchCacheShare)}
            </p>
          )}
        </div>

        {onSaveReport && (
          <button
            type="button"
            onClick={onSaveReport}
            className="shrink-0 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
          >
            Save &amp; share report
          </button>
        )}
      </div>
    </div>
  );
};

export default ReportView;
