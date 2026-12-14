import { useState, type FormEvent } from 'react';
import { useCategories } from '../../hooks/useCategories';
import type {
  Transaction,
  TransactionPayload,
  TransactionType,
} from '../../types/transactions/transactions';

interface TransactionFormProps {
  transaction?: Transaction;
  loading: boolean;
  onSubmit: (payload: TransactionPayload) => void;
  onCancel: () => void;
}

export function TransactionForm({
  transaction,
  loading,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const { data: categories } = useCategories();

  const [description, setDescription] = useState(
    transaction?.description ?? '',
  );
  const [amount, setAmount] = useState(transaction?.amount ?? '');
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? 'EXPENSE',
  );
  const [date, setDate] = useState(
    transaction?.date.slice(0, 10) ?? new Date().toLocaleDateString('en-CA'),
  );
  const [categoryId, setCategoryId] = useState(transaction?.category.id ?? '');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      description: description.trim(),
      amount: Number(amount),
      type,
      date,
      categoryId,
    });
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <input
        placeholder="Descrição"
        aria-label="Descrição"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={255}
        required
      />

      <input
        type="number"
        step="0.01"
        min="0.01"
        placeholder="Valor"
        aria-label="Valor"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        required
      />

      <select
        aria-label="Tipo"
        value={type}
        onChange={(event) => setType(event.target.value as TransactionType)}
      >
        <option value="EXPENSE">Saída</option>
        <option value="INCOME">Entrada</option>
      </select>

      <input
        type="date"
        aria-label="Data"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        required
      />

      <select
        aria-label="Categoria"
        value={categoryId}
        onChange={(event) => setCategoryId(event.target.value)}
        required
      >
        <option value="" disabled>
          Selecione a categoria
        </option>
        {categories?.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <div className="form-actions">
        <button type="submit" disabled={loading}>
          {transaction ? 'Salvar' : 'Adicionar'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
