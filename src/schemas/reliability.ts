import { z } from "zod";

export const ScoringMetricsSchema = z.object({
  /** months_with_income / 6. Range 0–1. */
  income_regularity: z.number(),
  /** total_income / total_essential_expenses. >1 means income covers expenses. */
  income_coverage_ratio: z.number(),
  /** present category-months / expected category-months. Range 0–1. */
  essential_payments_consistency: z.number(),
  /** Months where income exceeded essential expenses. Max 6. */
  good_months: z.number().int(),
  /** Estimated days the running balance was negative within the window. */
  negative_balance_days: z.number().int(),
  /** Count of late-fee transactions detected. */
  late_fee_events: z.number().int(),
});

export const ReliabilitySchema = z.object({
  user_id: z.string(),
  /** End date of the 6-month scoring window (YYYY-MM-DD). */
  from: z.string(),
  currency: z.string(),
  /** Composite score 0–100 derived from four weighted signals. */
  reliability_index: z.number().int().min(0).max(100),
  /** LOW 0–49 · MEDIUM 50–74 · HIGH 75–100 */
  score_band: z.enum(["LOW", "MEDIUM", "HIGH"]),
  metrics: ScoringMetricsSchema,
  /** Human-readable strings explaining each scoring factor. */
  drivers: z.array(z.string()),
});

export type ScoringMetrics = z.infer<typeof ScoringMetricsSchema>;
export type Reliability = z.infer<typeof ReliabilitySchema>;
export type ScoreBand = "LOW" | "MEDIUM" | "HIGH";
