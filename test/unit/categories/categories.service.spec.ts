// test/unit/categories/categories.service.spec.ts
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CategoriesRepository } from '../../../src/categories/categories.repository';
import { CategoriesService } from '../../../src/categories/categories.service';
import { CreateCategoryDto } from '../../../src/categories/dto/create-category.dto';
import { UpdateCategoryDto } from '../../../src/categories/dto/update-category.dto';

describe('CategoriesService', () => {
  let service: CategoriesService;

  const repositoryMock = {
    findAllByUser: jest.fn(),
    findById: jest.fn(),
    findByActiveName: jest.fn(),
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

  test('Should return a category by id scoped to the user', async () => {
    repositoryMock.findById.mockResolvedValue(category);

    const result = await service.getCategoryById(categoryId, userId);

    expect(repositoryMock.findById).toHaveBeenCalledWith(categoryId, userId);
    expect(result).toEqual(category);
  });

  test('Should throw NotFoundException when the category does not exist or belongs to another user', async () => {
    repositoryMock.findById.mockResolvedValue(null);

    await expect(service.getCategoryById(categoryId, userId)).rejects.toThrow(
      NotFoundException,
    );
  });

  test('Should create a category when the name is free', async () => {
    const dto: CreateCategoryDto = {
      name: category.name,
      description: category.description,
    };
    repositoryMock.findByActiveName.mockResolvedValue(null);
    repositoryMock.createCategory.mockResolvedValue(category);

    const result = await service.createCategory(dto, userId);

    expect(repositoryMock.findByActiveName).toHaveBeenCalledWith(
      userId,
      dto.name,
    );
    expect(repositoryMock.createCategory).toHaveBeenCalledWith({
      ...dto,
      userId,
    });
    expect(result).toEqual(category);
  });

  test('Should throw ConflictException when the user already has an active category with the same name', async () => {
    repositoryMock.findByActiveName.mockResolvedValue(category);

    await expect(
      service.createCategory({ name: category.name }, userId),
    ).rejects.toThrow(ConflictException);

    expect(repositoryMock.createCategory).not.toHaveBeenCalled();
  });

  test('Should throw NotFoundException when updating a category that is not found', async () => {
    repositoryMock.findById.mockResolvedValue(null);

    await expect(
      service.updateCategory(categoryId, { description: 'x' }, userId),
    ).rejects.toThrow(NotFoundException);

    expect(repositoryMock.updateCategory).not.toHaveBeenCalled();
  });

  test('Should throw ConflictException when renaming to a name used by another category', async () => {
    const dto: UpdateCategoryDto = { name: 'Transporte' };
    repositoryMock.findById.mockResolvedValue(category);
    repositoryMock.findByActiveName.mockResolvedValue({
      ...category,
      id: 'other-category-id',
      name: 'Transporte',
    });

    await expect(
      service.updateCategory(categoryId, dto, userId),
    ).rejects.toThrow(ConflictException);

    expect(repositoryMock.updateCategory).not.toHaveBeenCalled();
  });

  test('Should allow updating a category keeping its own name', async () => {
    const dto: UpdateCategoryDto = { name: category.name, description: 'Novo' };
    repositoryMock.findById.mockResolvedValue(category);
    repositoryMock.findByActiveName.mockResolvedValue(category);
    repositoryMock.updateCategory.mockResolvedValue({ ...category, ...dto });

    const result = await service.updateCategory(categoryId, dto, userId);

    expect(repositoryMock.updateCategory).toHaveBeenCalledWith(
      categoryId,
      dto,
      userId,
    );
    expect(result.description).toBe('Novo');
  });

  test('Should not check the name when the update has no name', async () => {
    const dto: UpdateCategoryDto = { description: 'Nova descrição' };
    repositoryMock.findById.mockResolvedValue(category);
    repositoryMock.updateCategory.mockResolvedValue({ ...category, ...dto });

    await service.updateCategory(categoryId, dto, userId);

    expect(repositoryMock.findByActiveName).not.toHaveBeenCalled();
  });

  test('Should delete a category scoped to the user', async () => {
    repositoryMock.findById.mockResolvedValue(category);
    repositoryMock.deleteCategory.mockResolvedValue(category);

    await service.deleteCategory(categoryId, userId);

    expect(repositoryMock.deleteCategory).toHaveBeenCalledWith(
      categoryId,
      userId,
    );
  });

  test('Should propagate repository errors', async () => {
    repositoryMock.findByActiveName.mockResolvedValue(null);
    repositoryMock.createCategory.mockRejectedValue(new Error('db error'));

    await expect(
      service.createCategory({ name: category.name }, userId),
    ).rejects.toThrow('db error');
  });
});
