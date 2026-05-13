import { z } from "zod";

export const TransactionSchema = z.object({
  id: z.string(),
  account_id: z.string(),
  user_id: z.string(),
  amount: z.number(),
  currency: z.string(),
  date: z.string(),
  description: z.string(),
  merchant_category_code: z.string().nullable().optional(),
  merchant_name: z.string().nullable().optional(),
  type: z.enum(["debit", "credit"]),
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
  total: z.number().int(),
  has_more: z.boolean(),
});

export const TransactionEventSchema = z.object({
  type: z.enum(["TRANSACTION_ADDED", "TRANSACTION_UPDATED", "TRANSACTION_DELETED"]),
  transaction: TransactionSchema.optional(),
  transaction_id: z.string().optional(),
});

export type Transaction = z.infer<typeof TransactionSchema>;
export type OffsetPaginatedResponse = z.infer<typeof OffsetPaginatedResponseSchema>;
export type UnpaginatedResponse = z.infer<typeof UnpaginatedResponseSchema>;
export type TransactionEvent = z.infer<typeof TransactionEventSchema>;
