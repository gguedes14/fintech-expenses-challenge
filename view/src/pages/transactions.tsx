import { useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/errors/errors';
import { FormError } from '../components/formError';
import { Pagination } from '../components/pagination';
import {
  TransactionFilterBar,
  type FilterValues,
} from '../components/transactions/transactionFilterBar';
import { TransactionForm } from '../components/transactions/transactionForm';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useTransactions,
  useUpdateTransaction,
} from '../hooks/useTransactions';
import type {
  Transaction,
  TransactionPayload,
} from '../types/transactions/transactions';
import { formatCurrency, formatDate } from '../utils/format';
import '../styles/transactions.css';

const LIMIT = 10;

export function Transactions() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterValues>({});
  const [formTarget, setFormTarget] = useState<Transaction | 'new' | null>(
    null,
  );

  const { data, isLoading, error } = useTransactions({
    page,
    limit: LIMIT,
    ...filters,
  });
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  const onError = (err: unknown) => toast.error(getErrorMessage(err));

  function handleFilters(next: FilterValues) {
    setFilters(next);
    setPage(1);
  }

  function handleSubmit(payload: TransactionPayload) {
    const done = (message: string) => () => {
      toast.success(message);
      setFormTarget(null);
    };

    if (formTarget && formTarget !== 'new') {
      updateMutation.mutate(
        { id: formTarget.id, payload },
        { onSuccess: done('Transação atualizada'), onError },
      );
      return;
    }

    createMutation.mutate(payload, {
      onSuccess: done('Transação criada'),
      onError,
    });
  }

  function handleDelete(transaction: Transaction) {
    if (!window.confirm(`Excluir "${transaction.description}"?`)) return;

    deleteMutation.mutate(transaction.id, {
      onSuccess: () => {
        toast.success('Transação excluída');
        if (data?.items.length === 1 && page > 1) setPage(page - 1);
      },
      onError,
    });
  }

  return (
    <section className="card">
      <div className="page-header">
        <h1>Transações</h1>
        {!formTarget && (
          <button onClick={() => setFormTarget('new')}>Nova transação</button>
        )}
      </div>

      {formTarget && (
        <TransactionForm
          key={formTarget === 'new' ? 'new' : formTarget.id}
          transaction={formTarget === 'new' ? undefined : formTarget}
          loading={createMutation.isPending || updateMutation.isPending}
          onSubmit={handleSubmit}
          onCancel={() => setFormTarget(null)}
        />
      )}

      <TransactionFilterBar value={filters} onChange={handleFilters} />

      {isLoading && <p>Carregando...</p>}
      <FormError message={error ? getErrorMessage(error) : null} />
      {data?.items.length === 0 && <p>Nenhuma transação encontrada.</p>}

      {data && data.items.length > 0 && (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th>Tipo</th>
                <th className="right">Valor</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{formatDate(transaction.date)}</td>
                  <td>{transaction.description}</td>
                  <td>{transaction.category.name}</td>
                  <td>{transaction.type === 'INCOME' ? 'Entrada' : 'Saída'}</td>
                  <td
                    className={`right ${
                      transaction.type === 'INCOME' ? 'income' : 'expense'
                    }`}
                  >
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="btn-secondary"
                        onClick={() => setFormTarget(transaction)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn-danger"
                        onClick={() => handleDelete(transaction)}
                        disabled={deleteMutation.isPending}
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={data?.totalPages ?? 1}
        onChange={setPage}
      />
    </section>
  );
}
