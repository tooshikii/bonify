import { z } from "zod";

export const MonthlyFlowSchema = z.object({
  month: z.string(), // "YYYY-MM"
  income: z.number(),
  expenses: z.number(),
  net: z.number(),
});

export type MonthlyFlow = z.infer<typeof MonthlyFlowSchema>;
