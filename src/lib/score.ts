import type { Reliability } from "@/schemas/reliability";

export interface ScoreComponents {
  incomeRegularity: number;
  coverageRatio: number;
  essentialConsistency: number;
  resilience: number;
}

export function computeScoreComponents(r: Reliability): ScoreComponents {
  const incomeRegularity = r.metrics.income_regularity * 25;
  const coverageRatio = Math.min(r.metrics.income_coverage_ratio / 2, 1) * 25;
  const essentialConsistency = r.metrics.essential_payments_consistency * 25;
  const resilience = r.reliability_index - incomeRegularity - coverageRatio - essentialConsistency;
  return { incomeRegularity, coverageRatio, essentialConsistency, resilience };
}

export function bandColor(band: string) {
  if (band === "HIGH") return "text-emerald-400";
  if (band === "MEDIUM") return "text-yellow-400";
  return "text-red-400";
}

export function bandBg(band: string) {
  if (band === "HIGH") return "bg-emerald-500";
  if (band === "MEDIUM") return "bg-yellow-500";
  return "bg-red-500";
}
