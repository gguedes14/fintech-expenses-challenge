import { Prisma, TransactionType } from '../../../generated/prisma/client';
import { PrismaService } from '../../../src/database/prisma.service';
import { DashboardRepository } from '../../../src/dashboard/dashboard.repository';

describe('DashboardRepository', () => {
  let repository: DashboardRepository;

  const prismaMock = {
    transaction: {
      groupBy: jest.fn(),
    },
    category: {
      findMany: jest.fn(),
    },
  };

  const userId = 'user-id';
  const period = {
    startDate: new Date('2026-12-01'),
    endDate: new Date('2026-12-31'),
  };

  beforeEach(() => {
    jest.resetAllMocks();

    repository = new DashboardRepository(
      prismaMock as unknown as PrismaService,
    );
  });

  test('Should sum transactions by type scoped to the user, ignoring deleted ones', async () => {
    prismaMock.transaction.groupBy.mockResolvedValue([
      { type: TransactionType.INCOME, _sum: { amount: new Prisma.Decimal('7300') } },
      { type: TransactionType.EXPENSE, _sum: { amount: new Prisma.Decimal('1659.5') } },
    ]);

    const result = await repository.sumByType(userId, period);

    expect(prismaMock.transaction.groupBy).toHaveBeenCalledWith({
      by: ['type'],
      where: {
        userId,
        deletedAt: null,
        date: { gte: period.startDate, lte: period.endDate },
      },
      _sum: { amount: true },
    });
    expect(result.map((row) => [row.type, row.total.toString()])).toEqual([
      [TransactionType.INCOME, '7300'],
      [TransactionType.EXPENSE, '1659.5'],
    ]);
  });

  test('Should not restrict the date when no period is given', async () => {
    prismaMock.transaction.groupBy.mockResolvedValue([]);

    await repository.sumByType(userId, {});

    expect(prismaMock.transaction.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId, deletedAt: null, date: { gte: undefined, lte: undefined } },
      }),
    );
  });

  test('Should return zero when the sum of a type is null', async () => {
    prismaMock.transaction.groupBy.mockResolvedValue([
      { type: TransactionType.INCOME, _sum: { amount: null } },
    ]);

    const result = await repository.sumByType(userId, {});

    expect(result[0].total.toString()).toBe('0');
  });

  test('Should return the expense totals by category ordered and limited', async () => {
    prismaMock.transaction.groupBy.mockResolvedValue([
      { categoryId: 'cat-1', _sum: { amount: new Prisma.Decimal('1430') } },
      { categoryId: 'cat-2', _sum: { amount: new Prisma.Decimal('546.4') } },
    ]);

    const result = await repository.sumExpensesByCategory(userId, period, 3);

    expect(prismaMock.transaction.groupBy).toHaveBeenCalledWith({
      by: ['categoryId'],
      where: {
        userId,
        deletedAt: null,
        date: { gte: period.startDate, lte: period.endDate },
        type: TransactionType.EXPENSE,
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 3,
    });
    expect(result.map((row) => [row.categoryId, row.total.toString()])).toEqual([
      ['cat-1', '1430'],
      ['cat-2', '546.4'],
    ]);
  });

  test('Should find the category names scoped to the user, including deleted ones', async () => {
    const categories = [{ id: 'cat-1', name: 'Fornecedor' }];
    prismaMock.category.findMany.mockResolvedValue(categories);

    const result = await repository.findCategoryNames(userId, ['cat-1']);

    expect(prismaMock.category.findMany).toHaveBeenCalledWith({
      where: { userId, id: { in: ['cat-1'] } },
      select: { id: true, name: true },
    });
    expect(result).toEqual(categories);
  });

  test('Should propagate database errors', async () => {
    prismaMock.transaction.groupBy.mockRejectedValue(new Error('db error'));

    await expect(repository.sumByType(userId, {})).rejects.toThrow('db error');
  });
});
