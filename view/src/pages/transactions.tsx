import { useState } from 'react';
import { getErrorMessage } from '../api/errors/errors';
import { FormError } from '../components/formError';
import { Pagination } from '../components/paginations';
import {
  TransactionFilterBar,
  type FilterValues,
} from '../components/transactionFilterBar';
import { useTransactions } from '../hooks/useTransactions';
import { formatCurrency, formatDate } from '../utils/format';
import '../styles/transactions.css';

const LIMIT = 5;

export function Transactions() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterValues>({});

  const { data, isLoading, error } = useTransactions({
    page,
    limit: LIMIT,
    ...filters,
  });

  function handleFilters(next: FilterValues) {
    setFilters(next);
    setPage(1);
  }

  return (
    <section className="card">
      <h1>Transações</h1>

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
