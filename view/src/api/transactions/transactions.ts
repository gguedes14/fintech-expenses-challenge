import { api } from '../client';
import type { Paginated } from '../../types/pagination';
import type {
  Transaction,
  TransactionFilters,
  TransactionPayload,
} from '../../types/transactions/transactions';

export async function listTransactions(
  filters: TransactionFilters,
): Promise<Paginated<Transaction>> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== undefined && value !== '',
    ),
  );

  const { data } = await api.get<Paginated<Transaction>>('/transactions', {
    params,
  });

  return data;
}

export async function createTransaction(
  payload: TransactionPayload,
): Promise<Transaction> {
  const { data } = await api.post<Transaction>('/transactions/create', payload);
  return data;
}

export async function updateTransaction(
  id: string,
  payload: Partial<TransactionPayload>,
): Promise<Transaction> {
  const { data } = await api.patch<Transaction>(
    `/transactions/update/${id}`,
    payload,
  );
  return data;
}

export async function deleteTransaction(id: string): Promise<void> {
  await api.delete(`/transactions/delete/${id}`);
}
