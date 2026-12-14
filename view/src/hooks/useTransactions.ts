import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '../api/transactions/transactions';
import type {
  TransactionFilters,
  TransactionPayload,
} from '../types/transactions/transactions';

const TRANSACTIONS_KEY = ['transactions'];

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: [...TRANSACTIONS_KEY, filters],
    queryFn: () => listTransactions(filters),
    placeholderData: keepPreviousData,
  });
}

function useRefreshAfterChange() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateTransaction() {
  const refresh = useRefreshAfterChange();

  return useMutation({ mutationFn: createTransaction, onSuccess: refresh });
}

export function useUpdateTransaction() {
  const refresh = useRefreshAfterChange();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TransactionPayload>;
    }) => updateTransaction(id, payload),
    onSuccess: refresh,
  });
}

export function useDeleteTransaction() {
  const refresh = useRefreshAfterChange();

  return useMutation({ mutationFn: deleteTransaction, onSuccess: refresh });
}
