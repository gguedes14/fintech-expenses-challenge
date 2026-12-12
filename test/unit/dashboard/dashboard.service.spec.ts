import { BadRequestException } from '@nestjs/common';
import { Prisma, TransactionType } from '../../../generated/prisma/client';
import { DashboardRepository } from '../../../src/dashboard/dashboard.repository';
import { DashboardService } from '../../../src/dashboard/dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;

  const repositoryMock = {
    sumByType: jest.fn(),
    sumExpensesByCategory: jest.fn(),
    findCategoryNames: jest.fn(),
  };

  const userId = 'user-id';

  const decimal = (value: string) => new Prisma.Decimal(value);

  const allTime = [
    { type: TransactionType.INCOME, total: decimal('8500') },
    { type: TransactionType.EXPENSE, total: decimal('3500.5') },
  ];

  const inPeriod = [
    { type: TransactionType.INCOME, total: decimal('1000') },
    { type: TransactionType.EXPENSE, total: decimal('250.25') },
  ];

  const mockSums = (history = allTime, period = inPeriod) => {
    repositoryMock.sumByType.mockImplementation(
      (_userId: string, filter: { startDate?: Date; endDate?: Date }) =>
        Promise.resolve(filter.startDate || filter.endDate ? period : history),
    );
  };

  beforeEach(() => {
    jest.resetAllMocks();

    service = new DashboardService(
      repositoryMock as unknown as DashboardRepository,
    );
  });

  test('Should build the dashboard with balance, period totals and top categories', async () => {
    mockSums();
    repositoryMock.sumExpensesByCategory.mockResolvedValue([
      { categoryId: 'cat-1', total: decimal('120.5') },
      { categoryId: 'cat-2', total: decimal('80') },
    ]);
    repositoryMock.findCategoryNames.mockResolvedValue([
      { id: 'cat-2', name: 'Transporte' },
      { id: 'cat-1', name: 'Alimentação' },
    ]);

    const result = await service.getDashboard(userId, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    expect(result).toEqual({
      balance: '4999.50',
      totalIncome: '1000.00',
      totalExpense: '250.25',
      topExpenseCategories: [
        { categoryId: 'cat-1', name: 'Alimentação', total: '120.50' },
        { categoryId: 'cat-2', name: 'Transporte', total: '80.00' },
      ],
    });
  });

  test('Should calculate the balance from the whole history, ignoring the period', async () => {
    mockSums();
    repositoryMock.sumExpensesByCategory.mockResolvedValue([]);
    repositoryMock.findCategoryNames.mockResolvedValue([]);

    const result = await service.getDashboard(userId, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    expect(repositoryMock.sumByType).toHaveBeenCalledWith(userId, {});
    expect(result.balance).toBe('4999.50');
    expect(result.totalIncome).toBe('1000.00');
  });

  test('Should convert the period strings to dates', async () => {
    mockSums();
    repositoryMock.sumExpensesByCategory.mockResolvedValue([]);
    repositoryMock.findCategoryNames.mockResolvedValue([]);

    await service.getDashboard(userId, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    const period = {
      startDate: new Date('2026-12-01'),
      endDate: new Date('2026-12-31'),
    };

    expect(repositoryMock.sumByType).toHaveBeenCalledWith(userId, period);
    expect(repositoryMock.sumExpensesByCategory).toHaveBeenCalledWith(
      userId,
      period,
      3,
    );
  });

  test('Should use the whole history when no period is given', async () => {
    mockSums();
    repositoryMock.sumExpensesByCategory.mockResolvedValue([]);
    repositoryMock.findCategoryNames.mockResolvedValue([]);

    const result = await service.getDashboard(userId, {});

    expect(repositoryMock.sumByType).toHaveBeenCalledWith(userId, {
      startDate: undefined,
      endDate: undefined,
    });
    expect(result.totalIncome).toBe('8500.00');
    expect(result.totalExpense).toBe('3500.50');
  });

  test('Should return zeros and an empty ranking when the user has no transactions', async () => {
    repositoryMock.sumByType.mockResolvedValue([]);
    repositoryMock.sumExpensesByCategory.mockResolvedValue([]);
    repositoryMock.findCategoryNames.mockResolvedValue([]);

    const result = await service.getDashboard(userId, {});

    expect(result).toEqual({
      balance: '0.00',
      totalIncome: '0.00',
      totalExpense: '0.00',
      topExpenseCategories: [],
    });
  });

  test('Should treat a missing type as zero', async () => {
    mockSums([{ type: TransactionType.INCOME, total: decimal('500') }], []);
    repositoryMock.sumExpensesByCategory.mockResolvedValue([]);
    repositoryMock.findCategoryNames.mockResolvedValue([]);

    const result = await service.getDashboard(userId, {});

    expect(result.balance).toBe('500.00');
    expect(result.totalExpense).toBe('0.00');
  });

  test('Should return a negative balance when expenses are greater than incomes', async () => {
    mockSums([
      { type: TransactionType.INCOME, total: decimal('100') },
      { type: TransactionType.EXPENSE, total: decimal('350.75') },
    ]);
    repositoryMock.sumExpensesByCategory.mockResolvedValue([]);
    repositoryMock.findCategoryNames.mockResolvedValue([]);

    const result = await service.getDashboard(userId, {});

    expect(result.balance).toBe('-250.75');
  });

  test('Should look up the names of the ranked categories only', async () => {
    mockSums();
    repositoryMock.sumExpensesByCategory.mockResolvedValue([
      { categoryId: 'cat-1', total: decimal('10') },
      { categoryId: 'cat-2', total: decimal('5') },
    ]);
    repositoryMock.findCategoryNames.mockResolvedValue([]);

    await service.getDashboard(userId, {});

    expect(repositoryMock.findCategoryNames).toHaveBeenCalledWith(userId, [
      'cat-1',
      'cat-2',
    ]);
  });

  test('Should fall back to Unknown when a ranked category name is not found', async () => {
    mockSums();
    repositoryMock.sumExpensesByCategory.mockResolvedValue([
      { categoryId: 'cat-1', total: decimal('10') },
    ]);
    repositoryMock.findCategoryNames.mockResolvedValue([]);

    const result = await service.getDashboard(userId, {});

    expect(result.topExpenseCategories).toEqual([
      { categoryId: 'cat-1', name: 'Unknown', total: '10.00' },
    ]);
  });

  test('Should throw BadRequestException when startDate is after endDate', async () => {
    await expect(
      service.getDashboard(userId, {
        startDate: '2026-12-31',
        endDate: '2026-12-01',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(repositoryMock.sumByType).not.toHaveBeenCalled();
    expect(repositoryMock.sumExpensesByCategory).not.toHaveBeenCalled();
  });

  test('Should propagate repository errors', async () => {
    repositoryMock.sumByType.mockRejectedValue(new Error('db error'));
    repositoryMock.sumExpensesByCategory.mockResolvedValue([]);

    await expect(service.getDashboard(userId, {})).rejects.toThrow('db error');
  });
});
