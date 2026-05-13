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

export async function fetchReliability(userId: string, from: string): Promise<Reliability> {
  const raw = await get(`/api/users/${userId}/reliability?from=${from}`);
  return ReliabilitySchema.parse(raw);
}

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

export async function fetchAllTransactions(
  userId: string,
  from: string,
  to: string
): Promise<Transaction[]> {
  const raw = await get(`/api/users/${userId}/transactions?from=${from}&to=${to}`);
  return UnpaginatedResponseSchema.parse(raw).transactions;
}
