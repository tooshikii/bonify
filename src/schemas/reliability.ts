import { z } from "zod";

export const ScoringMetricsSchema = z.object({
  income_regularity: z.number(),
  income_coverage_ratio: z.number(),
  essential_payments_consistency: z.number(),
  good_months: z.number().int(),
  negative_balance_days: z.number().int(),
  late_fee_events: z.number().int(),
});

export const ReliabilitySchema = z.object({
  user_id: z.string(),
  from: z.string(),
  currency: z.string(),
  reliability_index: z.number().int().min(0).max(100),
  score_band: z.enum(["LOW", "MEDIUM", "HIGH"]),
  metrics: ScoringMetricsSchema,
  drivers: z.array(z.string()),
});

export type ScoringMetrics = z.infer<typeof ScoringMetricsSchema>;
export type Reliability = z.infer<typeof ReliabilitySchema>;
export type ScoreBand = "LOW" | "MEDIUM" | "HIGH";
