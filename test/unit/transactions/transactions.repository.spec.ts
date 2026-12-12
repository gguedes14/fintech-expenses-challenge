import { TransactionsRepository } from '../../../src/transactions/transactions.repository';
import { PrismaService } from '../../../src/database/prisma.service';
import { CreateTransactionDto } from '../../../src/transactions/dto/create-transaction.dto';
import { UpdateTransactionDto } from '../../../src/transactions/dto/update-transaction.dto';

describe('TransactionsRepository', () => {
  let repository: TransactionsRepository;

  const prismaMock = {
    transaction: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  const userId = 'user-id';
  const transactionId = 'transaction-id';
  const categoryId = 'category-id';

  const transaction = {
    id: transactionId,
    description: 'Almoço',
    amount: '45.9',
    type: 'EXPENSE',
    date: new Date('2026-12-10'),
    createdAt: new Date('2026-12-10T00:00:00.000Z'),
    updatedAt: new Date('2026-12-10T00:00:00.000Z'),
    category: { id: categoryId, name: 'Alimentação' },
  };

  beforeEach(() => {
    jest.resetAllMocks();

    repository = new TransactionsRepository(
      prismaMock as unknown as PrismaService,
    );
  });

  test('Should create a transaction converting the date and attaching the user id', async () => {
    const dto = {
      description: 'Almoço',
      amount: 45.9,
      type: 'EXPENSE',
      date: '2026-12-10',
      categoryId,
    } as CreateTransactionDto;
    prismaMock.transaction.create.mockResolvedValue(transaction);

    const result = await repository.createTransaction(dto, userId);

    expect(prismaMock.transaction.create).toHaveBeenCalledWith({
      data: { ...dto, date: new Date('2026-12-10'), userId },
    });
    expect(result).toEqual(transaction);
  });

  test('Should list transactions by user applying all filters', async () => {
    const filters = {
      type: 'EXPENSE' as const,
      categoryId,
      startDate: new Date('2026-12-01'),
      endDate: new Date('2026-12-31'),
    };
    prismaMock.transaction.findMany.mockResolvedValue([transaction]);

    const result = await repository.findAllByUserId(userId, filters, 1, 10);

    expect(prismaMock.transaction.findMany).toHaveBeenCalledWith({
      where: {
        userId,
        deletedAt: null,
        type: 'EXPENSE',
        categoryId,
        date: { gte: filters.startDate, lte: filters.endDate },
      },
      skip: 0,
      take: 10,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      select: expect.any(Object),
    });
    expect(result).toEqual([transaction]);
  });

  test('Should include the category id and name in the listing', async () => {
    prismaMock.transaction.findMany.mockResolvedValue([]);

    await repository.findAllByUserId(userId, {}, 1, 10);

    const { select } = prismaMock.transaction.findMany.mock.calls[0][0];
    expect(select.category).toEqual({ select: { id: true, name: true } });
    expect(select.userId).toBeUndefined();
    expect(select.deletedAt).toBeUndefined();
  });

  test('Should calculate skip from page and limit', async () => {
    prismaMock.transaction.findMany.mockResolvedValue([]);

    await repository.findAllByUserId(userId, {}, 3, 10);

    expect(prismaMock.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 20, take: 10 }),
    );
  });

  test('Should always scope the listing to the given user', async () => {
    prismaMock.transaction.findMany.mockResolvedValue([]);

    await repository.findAllByUserId(userId, {}, 1, 10);

    expect(prismaMock.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId }),
      }),
    );
  });

  test('Should count transactions with the same filters of the listing', async () => {
    const filters = {
      type: 'INCOME' as const,
      startDate: new Date('2026-12-01'),
    };
    prismaMock.transaction.count.mockResolvedValue(7);

    const result = await repository.countByUserId(userId, filters);

    expect(prismaMock.transaction.count).toHaveBeenCalledWith({
      where: {
        userId,
        deletedAt: null,
        type: 'INCOME',
        date: { gte: filters.startDate },
      },
    });
    expect(result).toBe(7);
  });

  test('Should find a transaction by id scoped to the user', async () => {
    prismaMock.transaction.findFirst.mockResolvedValue(transaction);

    const result = await repository.findById(transactionId, userId);

    expect(prismaMock.transaction.findFirst).toHaveBeenCalledWith({
      where: { id: transactionId, userId, deletedAt: null },
      select: expect.any(Object),
    });
    expect(result).toEqual(transaction);
  });

  test('Should return null when the transaction does not belong to the user', async () => {
    prismaMock.transaction.findFirst.mockResolvedValue(null);

    const result = await repository.findById(transactionId, 'other-user');

    expect(result).toBeNull();
  });

  test('Should update a transaction scoped to the user', async () => {
    const dto: UpdateTransactionDto = { description: 'Jantar' };
    prismaMock.transaction.updateMany.mockResolvedValue({ count: 1 });

    const result = await repository.updateTransaction(
      transactionId,
      userId,
      dto,
    );

    expect(prismaMock.transaction.updateMany).toHaveBeenCalledWith({
      where: { id: transactionId, userId, deletedAt: null },
      data: dto,
    });
    expect(result).toEqual({ count: 1 });
  });

  test('Should convert the date string to a Date when updating', async () => {
    prismaMock.transaction.updateMany.mockResolvedValue({ count: 1 });

    await repository.updateTransaction(transactionId, userId, {
      date: '2026-12-11',
    });

    expect(prismaMock.transaction.updateMany).toHaveBeenCalledWith({
      where: { id: transactionId, userId, deletedAt: null },
      data: { date: new Date('2026-12-11') },
    });
  });

  test('Should propagate database errors', async () => {
    prismaMock.transaction.findMany.mockRejectedValue(new Error('db error'));

    await expect(
      repository.findAllByUserId(userId, {}, 1, 10),
    ).rejects.toThrow('db error');
  });

  test('Should soft delete a transaction scoped to the user', async () => {
    prismaMock.transaction.updateMany.mockResolvedValue({ count: 1 });

    const result = await repository.deleteTransaction(transactionId, userId);

    expect(prismaMock.transaction.updateMany).toHaveBeenCalledWith({
      where: { id: transactionId, userId, deletedAt: null },
      data: { deletedAt: expect.any(Date) },
    });
    expect(result).toEqual({ count: 1 });
  });

  test('Should not touch already deleted transactions', async () => {
    prismaMock.transaction.updateMany.mockResolvedValue({ count: 0 });

    const result = await repository.deleteTransaction(transactionId, userId);

    expect(result).toEqual({ count: 0 });
  });
});
