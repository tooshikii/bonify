import { z } from "zod";

export const MonthlyFlowSchema = z.object({
  /** "YYYY-MM" — derived by slicing transaction.date. */
  month: z.string(),
  /** Sum of all positive-amount transactions in the month. */
  income: z.number(),
  /** Sum of absolute values of all negative-amount transactions. */
  expenses: z.number(),
  /** income − expenses. Negative means outflows exceeded inflows. */
  net: z.number(),
});

export type MonthlyFlow = z.infer<typeof MonthlyFlowSchema>;
