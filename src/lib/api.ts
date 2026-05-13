import { DiscoverySchema, type Discovery } from "@/schemas/discovery";
import { ReliabilitySchema, type Reliability } from "@/schemas/reliability";
import {
  OffsetPaginatedResponseSchema,
  UnpaginatedResponseSchema,
  type OffsetPaginatedResponse,
  type Transaction,
} from "@/schemas/transaction";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL!;

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
}

/** Fetches API metadata including the list of available user IDs. */
export async function fetchDiscovery(): Promise<Discovery> {
  const raw = await get("/");
  return DiscoverySchema.parse(raw);
}

/**
 * Fetches the reliability score for a user.
 *
 * The scoring window is 6 calendar months back from `from`.
 * Example: from=2026-05-13 → window covers 2025-11-13 to 2026-05-13.
 *
 * @param from - End date of the scoring window (YYYY-MM-DD).
 */
export async function fetchReliability(userId: string, from: string): Promise<Reliability> {
  const raw = await get(`/api/users/${userId}/reliability?from=${from}`);
  return ReliabilitySchema.parse(raw);
}

/**
 * Fetches one page of transactions for a user (offset pagination).
 *
 * Transactions are returned in arbitrary order — sort client-side.
 * Max `limit` is 500. Default is 50.
 *
 * @param from - Start date inclusive (YYYY-MM-DD).
 * @param to   - End date inclusive (YYYY-MM-DD).
 * @param page - 1-indexed page number.
 */
export async function fetchTransactionsPaginated(
  userId: string,
  from: string,
  to: string,
  page: number,
  limit = 50
): Promise<OffsetPaginatedResponse> {
  const raw = await get(
    `/api/users/${userId}/transactions?from=${from}&to=${to}&page=${page}&limit=${limit}`
  );
  return OffsetPaginatedResponseSchema.parse(raw);
}

/**
 * Fetches ALL transactions for a date range in a single request (no pagination params).
 *
 * Use only for bounded windows (e.g. the 6-month scoring window).
 * Large date ranges can return 10 000+ records.
 *
 * @param from - Start date inclusive (YYYY-MM-DD).
 * @param to   - End date inclusive (YYYY-MM-DD).
 */
export async function fetchAllTransactions(
  userId: string,
  from: string,
  to: string
): Promise<Transaction[]> {
  const raw = await get(`/api/users/${userId}/transactions?from=${from}&to=${to}`);
  return UnpaginatedResponseSchema.parse(raw).transactions;
}
