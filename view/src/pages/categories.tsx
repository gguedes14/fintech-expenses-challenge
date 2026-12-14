import { useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/errors/errors';
import { CategoryForm } from '../components/categories/categoryForm';
import { FormError } from '../components/formError';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../hooks/useCategories';
import type { Category, CategoryPayload } from '../types/categories/categories';
import '../styles/categories.css';

export function Categories() {
  const { data: categories, isLoading, error } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [editing, setEditing] = useState<Category | null>(null);
  const [formKey, setFormKey] = useState(0);

  const saving = createMutation.isPending || updateMutation.isPending;

  function resetForm(category: Category | null) {
    setEditing(category);
    setFormKey((key) => key + 1);
  }

  function handleSubmit(payload: CategoryPayload) {
    const onError = (err: unknown) => toast.error(getErrorMessage(err));

    if (editing) {
      updateMutation.mutate(
        { id: editing.id, payload },
        {
          onSuccess: () => {
            toast.success('Categoria atualizada');
            resetForm(null);
          },
          onError,
        },
      );
      return;
    }

    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success('Categoria criada');
        resetForm(null);
      },
      onError,
    });
  }

  function handleDelete(category: Category) {
    if (!window.confirm(`Excluir "${category.name}"?`)) return;

    deleteMutation.mutate(category.id, {
      onSuccess: () => {
        toast.success('Categoria excluída');
        if (editing?.id === category.id) resetForm(null);
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  }

  return (
    <section className="card">
      <h1>Categorias</h1>

      <CategoryForm
        key={formKey}
        category={editing ?? undefined}
        loading={saving}
        onSubmit={handleSubmit}
        onCancel={() => resetForm(null)}
      />

      {isLoading && <p>Carregando...</p>}
      <FormError message={error ? getErrorMessage(error) : null} />
      {categories?.length === 0 && <p>Nenhuma categoria ainda.</p>}

      <ul className="category-list">
        {categories?.map((category) => (
          <li key={category.id} className="category-item">
            <div>
              <strong>{category.name}</strong>
              {category.description && <p>{category.description}</p>}
            </div>
            <div className="row-actions">
              <button
                className="btn-secondary"
                onClick={() => resetForm(category)}
              >
                Editar
              </button>
              <button
                className="btn-danger"
                onClick={() => handleDelete(category)}
                disabled={deleteMutation.isPending}
              >
                Excluir
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
