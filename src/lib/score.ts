import type { Reliability } from "@/schemas/reliability";

/** Approximate point contribution of each signal toward the 100-point reliability index. */
export interface ScoreComponents {
  /** `income_regularity × 25`. Max 25 pts. How consistently income arrived each month. */
  incomeRegularity: number;
  /** `min(income_coverage_ratio / 2, 1) × 25`. Max 25 pts. Whether income covered essential expenses. */
  coverageRatio: number;
  /** `essential_payments_consistency × 25`. Max 25 pts. Whether essential categories were paid each month. */
  essentialConsistency: number;
  /** `reliability_index − (other three)`. Residual; can be negative if approximations overestimate. */
  resilience: number;
}

/**
 * Approximates how many of the 100 possible points came from each signal.
 *
 * Three signals are estimated directly from API ratios (each max 25 pts).
 * `resilience` is the remainder: `reliability_index − the other three`.
 * It can go negative when the approximations overestimate the three signals.
 */
export function computeScoreComponents(r: Reliability): ScoreComponents {
  const incomeRegularity = r.metrics.income_regularity * 25;
  const coverageRatio = Math.min(r.metrics.income_coverage_ratio / 2, 1) * 25;
  const essentialConsistency = r.metrics.essential_payments_consistency * 25;
  const resilience = r.reliability_index - incomeRegularity - coverageRatio - essentialConsistency;
  return { incomeRegularity, coverageRatio, essentialConsistency, resilience };
}

/** Tailwind text color for a score band. */
export function bandColor(band: string) {
  if (band === "HIGH") return "text-emerald-400";
  if (band === "MEDIUM") return "text-yellow-400";
  return "text-red-400";
}

/** Hex color for a score component bar. ≥18 = green, ≥10 = yellow, <10 = red. */
export function barColor(value: number) {
  if (value >= 18) return "#34d399";
  if (value >= 10) return "#fbbf24";
  return "#f87171";
}

/** Tailwind background color for a score band. */
export function bandBg(band: string) {
  if (band === "HIGH") return "bg-emerald-500";
  if (band === "MEDIUM") return "bg-yellow-500";
  return "bg-red-500";
}
