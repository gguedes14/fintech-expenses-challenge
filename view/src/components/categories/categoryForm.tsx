import { useState, type FormEvent } from 'react';
import type {
  Category,
  CategoryPayload,
} from '../../types/categories/categories';

interface CategoryFormProps {
  category?: Category;
  loading: boolean;
  onSubmit: (payload: CategoryPayload) => void;
  onCancel?: () => void;
}

export function CategoryForm({
  category,
  loading,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const [name, setName] = useState(category?.name ?? '');
  const [description, setDescription] = useState(category?.description ?? '');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ name: name.trim(), description: description.trim() });
  }

  return (
    <form className="inline-form" onSubmit={handleSubmit}>
      <input
        placeholder="Nome"
        aria-label="Nome"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={100}
        required
      />
      <input
        placeholder="Descrição (opcional)"
        aria-label="Descrição"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={255}
      />
      <button type="submit" disabled={loading}>
        {category ? 'Salvar' : 'Adicionar'}
      </button>
      {category && onCancel && (
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
      )}
    </form>
  );
}
