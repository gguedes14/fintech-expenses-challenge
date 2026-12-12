import { NotFoundException } from '@nestjs/common';
import { CategoriesRepository } from '../../../src/categories/categories.repository';
import { CategoriesService } from '../../../src/categories/categories.service';
import { CreateCategoryDto } from '../../../src/categories/dto/create-category.dto';
import { UpdateCategoryDto } from '../../../src/categories/dto/update-category.dto';

describe('CategoriesService', () => {
  let service: CategoriesService;

  const repositoryMock = {
    findAllByUser: jest.fn(),
    findById: jest.fn(),
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
  };

  const userId = 'user-id';
  const categoryId = 'category-id';

  const category = {
    id: categoryId,
    name: 'Alimentação',
    description: 'Gastos com comida',
    userId,
    createdAt: new Date('2026-12-01T00:00:00.000Z'),
    updatedAt: new Date('2026-12-01T00:00:00.000Z'),
  };

  beforeEach(() => {
    jest.resetAllMocks();

    service = new CategoriesService(
      repositoryMock as unknown as CategoriesRepository,
    );
  });

  test('Should list the categories of the given user', async () => {
    repositoryMock.findAllByUser.mockResolvedValue([category]);

    const result = await service.getAllCategoriesByUser(userId);

    expect(repositoryMock.findAllByUser).toHaveBeenCalledWith(userId);
    expect(result).toEqual([category]);
  });

  test('Should return a category by id', async () => {
    repositoryMock.findById.mockResolvedValue(category);

    const result = await service.getCategoryById(categoryId, userId);

    expect(repositoryMock.findById).toHaveBeenCalledWith(categoryId, userId);
    expect(result).toEqual(category);
  });

  test('Should throw NotFoundException when the category does not exist', async () => {
    repositoryMock.findById.mockResolvedValue(null);

    await expect(service.getCategoryById(categoryId, userId)).rejects.toThrow(
      NotFoundException,
    );

    expect(repositoryMock.findById).toHaveBeenCalledWith(categoryId, userId);
  });

  test('Should create a category attaching the user id to the dto data', async () => {
    const dto: CreateCategoryDto = {
      name: category.name,
      description: category.description,
    };
    repositoryMock.createCategory.mockResolvedValue(category);

    const result = await service.createCategory(dto, userId);

    expect(repositoryMock.createCategory).toHaveBeenCalledWith({
      ...dto,
      userId,
    });
    expect(result).toEqual(category);
  });

  test('Should update a category with the given data', async () => {
    const dto: UpdateCategoryDto = { description: 'Nova descrição' };
    repositoryMock.updateCategory.mockResolvedValue({ ...category, ...dto });

    const result = await service.updateCategory(categoryId, dto , userId);

    expect(repositoryMock.updateCategory).toHaveBeenCalledWith(categoryId, dto, userId);
    expect(result.description).toBe(dto.description);
  });

  test('Should delete a category by id', async () => {
    repositoryMock.deleteCategory.mockResolvedValue(category);

    const result = await service.deleteCategory(categoryId, userId);

    expect(repositoryMock.deleteCategory).toHaveBeenCalledWith(categoryId, userId);
    expect(result).toEqual(category);
  });

  test('Should propagate repository errors', async () => {
    repositoryMock.createCategory.mockRejectedValue(new Error('db error'));

    await expect(
      service.createCategory({ name: category.name }, userId),
    ).rejects.toThrow('db error');
  });
});
