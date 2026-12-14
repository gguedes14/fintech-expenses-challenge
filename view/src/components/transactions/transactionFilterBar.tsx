import { useCategories } from '../../hooks/useCategories';
import type {
  TransactionFilters,
  TransactionType,
} from '../../types/transactions/transactions';

export type FilterValues = Omit<TransactionFilters, 'page' | 'limit'>;

interface TransactionFilterBarProps {
  value: FilterValues;
  onChange: (value: FilterValues) => void;
}

export function TransactionFilterBar({
  value,
  onChange,
}: TransactionFilterBarProps) {
  const { data: categories } = useCategories();

  return (
    <div className="filters">
      <select
        aria-label="Tipo"
        value={value.type ?? ''}
        onChange={(event) =>
          onChange({
            ...value,
            type: (event.target.value || undefined) as
              TransactionType | undefined,
          })
        }
      >
        <option value="">Todos os tipos</option>
        <option value="INCOME">Entrada</option>
        <option value="EXPENSE">Saída</option>
      </select>

      <select
        aria-label="Categoria"
        value={value.categoryId ?? ''}
        onChange={(event) =>
          onChange({ ...value, categoryId: event.target.value || undefined })
        }
      >
        <option value="">Todas as categorias</option>
        {categories?.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <input
        type="date"
        aria-label="Data inicial"
        value={value.startDate ?? ''}
        onChange={(event) =>
          onChange({ ...value, startDate: event.target.value || undefined })
        }
      />

      <input
        type="date"
        aria-label="Data final"
        value={value.endDate ?? ''}
        onChange={(event) =>
          onChange({ ...value, endDate: event.target.value || undefined })
        }
      />

      <button className="btn-secondary" onClick={() => onChange({})}>
        Limpar
      </button>
    </div>
  );
}
