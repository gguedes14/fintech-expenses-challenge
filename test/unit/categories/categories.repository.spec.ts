import { CategoriesRepository } from '../../../src/categories/categories.repository';
import { PrismaService } from '../../../src/database/prisma.service';

describe('CategoriesRepository', () => {
  let repository: CategoriesRepository;

  const prismaMock = {
    category: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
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

    repository = new CategoriesRepository(
      prismaMock as unknown as PrismaService,
    );
  });

  test('Should list active categories by user omitting deletedAt', async () => {
    prismaMock.category.findMany.mockResolvedValue([category]);

    const result = await repository.findAllByUser(userId);

    expect(prismaMock.category.findMany).toHaveBeenCalledWith({
      where: { userId, deletedAt: null },
      omit: { deletedAt: true },
    });
    expect(result).toEqual([category]);
  });

  test('Should find a category by id scoped to the user', async () => {
    prismaMock.category.findFirst.mockResolvedValue(category);

    const result = await repository.findById(categoryId, userId);

    expect(prismaMock.category.findFirst).toHaveBeenCalledWith({
      where: { id: categoryId, userId, deletedAt: null },
      omit: { deletedAt: true },
    });
    expect(result).toEqual(category);
  });

  test('Should return null when the category does not exist', async () => {
    prismaMock.category.findFirst.mockResolvedValue(null);

    const result = await repository.findById(categoryId, userId);

    expect(result).toBeNull();
  });

  test('Should find an active category by name ignoring case', async () => {
    prismaMock.category.findFirst.mockResolvedValue(category);

    const result = await repository.findByActiveName(userId, 'alimentação');

    expect(prismaMock.category.findFirst).toHaveBeenCalledWith({
      where: {
        userId,
        deletedAt: null,
        name: { equals: 'alimentação', mode: 'insensitive' },
      },
    });
    expect(result).toEqual(category);
  });

  test('Should create a category with the given data', async () => {
    const data = {
      name: category.name,
      description: category.description,
      userId,
    };
    prismaMock.category.create.mockResolvedValue(category);

    const result = await repository.createCategory(data);

    expect(prismaMock.category.create).toHaveBeenCalledWith({ data });
    expect(result).toEqual(category);
  });

  test('Should update a category scoped to the user', async () => {
    const data = { description: 'Nova descrição' };
    prismaMock.category.update.mockResolvedValue({ ...category, ...data });

    const result = await repository.updateCategory(categoryId, data, userId);

    expect(prismaMock.category.update).toHaveBeenCalledWith({
      where: { id: categoryId, userId },
      data,
    });
    expect(result.description).toBe(data.description);
  });

  test('Should soft delete a category scoped to the user', async () => {
    prismaMock.category.update.mockResolvedValue(category);

    await repository.deleteCategory(categoryId, userId);

    expect(prismaMock.category.update).toHaveBeenCalledWith({
      where: { id: categoryId, userId },
      data: { deletedAt: expect.any(Date) },
    });
  });

  test('Should propagate database errors', async () => {
    prismaMock.category.create.mockRejectedValue(new Error('db error'));

    await expect(
      repository.createCategory({ name: category.name, userId }),
    ).rejects.toThrow('db error');
  });
});
