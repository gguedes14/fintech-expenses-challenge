import { useState } from 'react';
import { getErrorMessage } from '../api/errors/errors';
import { FormError } from '../components/formError';
import { StatCard } from '../components/statCard';
import { useDashboard } from '../hooks/useDashboard';
import type { DashboardPeriod } from '../types/dashboard/dashboard';
import { formatCurrency } from '../utils/format';
import '../styles/dashboard.css';

export function Dashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>({});
  const { data, isLoading, error } = useDashboard(period);

  const balanceTone = data && Number(data.balance) < 0 ? 'expense' : 'income';

  return (
    <section className="card">
      <div className="page-header">
        <h1>Dashboard</h1>

        <div className="filters">
          <input
            type="date"
            aria-label="Data inicial"
            value={period.startDate ?? ''}
            max={period.endDate}
            onChange={(event) =>
              setPeriod({
                ...period,
                startDate: event.target.value || undefined,
              })
            }
          />
          <input
            type="date"
            aria-label="Data final"
            value={period.endDate ?? ''}
            min={period.startDate}
            onChange={(event) =>
              setPeriod({ ...period, endDate: event.target.value || undefined })
            }
          />
          <button className="btn-secondary" onClick={() => setPeriod({})}>
            Limpar
          </button>
        </div>
      </div>

      {isLoading && <p>Carregando...</p>}
      <FormError message={error ? getErrorMessage(error) : null} />

      {data && (
        <>
          <div className="stats">
            <StatCard
              label="Saldo atual"
              value={formatCurrency(data.balance)}
              hint="Todo o histórico"
              tone={balanceTone}
            />
            <StatCard
              label="Entradas"
              value={formatCurrency(data.totalIncome)}
              hint={
                period.startDate || period.endDate
                  ? 'No período'
                  : 'Todo o histórico'
              }
              tone="income"
            />
            <StatCard
              label="Saídas"
              value={formatCurrency(data.totalExpense)}
              hint={
                period.startDate || period.endDate
                  ? 'No período'
                  : 'Todo o histórico'
              }
              tone="expense"
            />
          </div>

          <h2>Maiores categorias de saída</h2>

          {data.topExpenseCategories.length === 0 && (
            <p>Nenhuma saída no período.</p>
          )}

          <ol className="top-list">
            {data.topExpenseCategories.map((category) => (
              <li key={category.categoryId}>
                <span>{category.name}</span>
                <strong className="expense">
                  {formatCurrency(category.total)}
                </strong>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
