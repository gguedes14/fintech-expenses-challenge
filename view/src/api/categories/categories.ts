import { api } from '../client';
import type {
  Category,
  CategoryPayload,
} from '../../types/categories/categories';

export async function listCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>('/categories');

  return data;
}

export async function createCategory(
  payload: CategoryPayload,
): Promise<Category> {
  const { data } = await api.post<Category>('/categories/create', payload);

  return data;
}

export async function updateCategory(
  id: string,
  payload: Partial<CategoryPayload>,
): Promise<Category> {
  const { data } = await api.patch<Category>(
    `/categories/update/${id}`,
    payload,
  );

  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/categories/delete/${id}`);
}
