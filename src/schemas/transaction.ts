import { z } from "zod";

export const TransactionSchema = z.object({
  id: z.string(),
  account_id: z.string(),
  user_id: z.string(),
  /** Negative = debit (outflow), positive = credit (inflow). */
  amount: z.number(),
  currency: z.string(),
  /** Transaction date (YYYY-MM-DD). API returns records in arbitrary order. */
  date: z.string(),
  description: z.string(),
  /** ISO 18245 merchant category code. Null when unavailable. */
  merchant_category_code: z.string().nullable().optional(),
  merchant_name: z.string().nullable().optional(),
  /** Redundant with amount sign — both are present by API design. */
  type: z.enum(["debit", "credit"]),
  /** Timestamp the transaction was synced from the banking API. */
  synced_at: z.string(),
});

export const OffsetPaginatedResponseSchema = z.object({
  transactions: z.array(TransactionSchema),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
  total_pages: z.number().int(),
  has_more: z.boolean(),
});

export const UnpaginatedResponseSchema = z.object({
  transactions: z.array(TransactionSchema),
  /** Total count across all records, not just this page. */
  total: z.number().int(),
  has_more: z.boolean(),
});

export const TransactionEventSchema = z.object({
  type: z.enum(["TRANSACTION_ADDED", "TRANSACTION_UPDATED", "TRANSACTION_DELETED"]),
  /** Present for ADDED and UPDATED events. */
  transaction: TransactionSchema.optional(),
  /** Present only for DELETED events. */
  transaction_id: z.string().optional(),
});

export type Transaction = z.infer<typeof TransactionSchema>;
export type OffsetPaginatedResponse = z.infer<typeof OffsetPaginatedResponseSchema>;
export type UnpaginatedResponse = z.infer<typeof UnpaginatedResponseSchema>;
export type TransactionEvent = z.infer<typeof TransactionEventSchema>;
