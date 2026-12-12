// test/unit/transactions/transactions.service.spec.ts
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CategoriesService } from '../../../src/categories/categories.service';
import { CreateTransactionDto } from '../../../src/transactions/dto/create-transaction.dto';
import { UpdateTransactionDto } from '../../../src/transactions/dto/update-transaction.dto';
import { TransactionsRepository } from '../../../src/transactions/transactions.repository';
import { TransactionsService } from '../../../src/transactions/transactions.service';

describe('TransactionsService', () => {
  let service: TransactionsService;

  const repositoryMock = {
    createTransaction: jest.fn(),
    findAllByUserId: jest.fn(),
    countByUserId: jest.fn(),
    findById: jest.fn(),
    updateTransaction: jest.fn(),
    deleteTransaction: jest.fn(),
  };

  const categoriesServiceMock = {
    getCategoryById: jest.fn(),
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
    category: { id: categoryId, name: 'Alimentação' },
  };

  beforeEach(() => {
    jest.resetAllMocks();

    service = new TransactionsService(
      repositoryMock as unknown as TransactionsRepository,
      categoriesServiceMock as unknown as CategoriesService,
    );
  });

  test('Should validate the category ownership before creating a transaction', async () => {
    const dto = {
      description: 'Almoço',
      amount: 45.9,
      type: 'EXPENSE',
      date: '2026-12-10',
      categoryId,
    } as CreateTransactionDto;
    categoriesServiceMock.getCategoryById.mockResolvedValue({ id: categoryId });
    repositoryMock.createTransaction.mockResolvedValue(transaction);

    const result = await service.createTransaction(userId, dto);

    expect(categoriesServiceMock.getCategoryById).toHaveBeenCalledWith(
      categoryId,
      userId,
    );
    expect(repositoryMock.createTransaction).toHaveBeenCalledWith(dto, userId);
    expect(result).toEqual(transaction);
  });

  test('Should not create a transaction when the category is not found', async () => {
    const dto = { categoryId } as CreateTransactionDto;
    categoriesServiceMock.getCategoryById.mockRejectedValue(
      new NotFoundException('Category not found'),
    );

    await expect(service.createTransaction(userId, dto)).rejects.toThrow(
      NotFoundException,
    );

    expect(repositoryMock.createTransaction).not.toHaveBeenCalled();
  });

  test('Should list transactions with pagination data', async () => {
    repositoryMock.findAllByUserId.mockResolvedValue([transaction]);
    repositoryMock.countByUserId.mockResolvedValue(25);

    const result = await service.getAllTransactionsByUser(userId, {
      page: 2,
      limit: 10,
    });

    expect(result).toEqual({
      items: [transaction],
      total: 25,
      page: 2,
      limit: 10,
      totalPages: 3,
    });
  });

  test('Should convert the period filters to dates and use the same filters in list and count', async () => {
    repositoryMock.findAllByUserId.mockResolvedValue([]);
    repositoryMock.countByUserId.mockResolvedValue(0);

    await service.getAllTransactionsByUser(userId, {
      page: 1,
      limit: 10,
      type: 'EXPENSE',
      categoryId,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    const filters = {
      type: 'EXPENSE',
      categoryId,
      startDate: new Date('2026-12-01'),
      endDate: new Date('2026-12-31'),
    };

    expect(repositoryMock.findAllByUserId).toHaveBeenCalledWith(
      userId,
      filters,
      1,
      10,
    );
    expect(repositoryMock.countByUserId).toHaveBeenCalledWith(userId, filters);
  });

  test('Should throw BadRequestException when startDate is after endDate', async () => {
    await expect(
      service.getAllTransactionsByUser(userId, {
        page: 1,
        limit: 10,
        startDate: '2026-12-31',
        endDate: '2026-12-01',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(repositoryMock.findAllByUserId).not.toHaveBeenCalled();
    expect(repositoryMock.countByUserId).not.toHaveBeenCalled();
  });

  test('Should return a transaction by id scoped to the user', async () => {
    repositoryMock.findById.mockResolvedValue(transaction);

    const result = await service.getTransactionById(transactionId, userId);

    expect(repositoryMock.findById).toHaveBeenCalledWith(transactionId, userId);
    expect(result).toEqual(transaction);
  });

  test('Should throw NotFoundException when the transaction does not exist or belongs to another user', async () => {
    repositoryMock.findById.mockResolvedValue(null);

    await expect(
      service.getTransactionById(transactionId, userId),
    ).rejects.toThrow(NotFoundException);
  });

  test('Should validate the new category ownership when updating the category', async () => {
    const dto: UpdateTransactionDto = { categoryId };
    categoriesServiceMock.getCategoryById.mockResolvedValue({ id: categoryId });
    repositoryMock.updateTransaction.mockResolvedValue({ count: 1 });
    repositoryMock.findById.mockResolvedValue(transaction);

    await service.updateTransaction(transactionId, userId, dto);

    expect(categoriesServiceMock.getCategoryById).toHaveBeenCalledWith(
      categoryId,
      userId,
    );
  });

  test('Should not check the category when the update has no categoryId', async () => {
    const dto: UpdateTransactionDto = { description: 'Jantar' };
    repositoryMock.updateTransaction.mockResolvedValue({ count: 1 });
    repositoryMock.findById.mockResolvedValue(transaction);

    await service.updateTransaction(transactionId, userId, dto);

    expect(categoriesServiceMock.getCategoryById).not.toHaveBeenCalled();
  });

  test('Should return the updated transaction', async () => {
    const dto: UpdateTransactionDto = { description: 'Jantar' };
    const updated = { ...transaction, description: 'Jantar' };
    repositoryMock.updateTransaction.mockResolvedValue({ count: 1 });
    repositoryMock.findById.mockResolvedValue(updated);

    const result = await service.updateTransaction(transactionId, userId, dto);

    expect(repositoryMock.updateTransaction).toHaveBeenCalledWith(
      transactionId,
      userId,
      dto,
    );
    expect(result).toEqual(updated);
  });

  test('Should throw NotFoundException when updating a transaction that is not found', async () => {
    repositoryMock.updateTransaction.mockResolvedValue({ count: 0 });

    await expect(
      service.updateTransaction(transactionId, userId, { description: 'x' }),
    ).rejects.toThrow(NotFoundException);

    expect(repositoryMock.findById).not.toHaveBeenCalled();
  });

  test('Should delete a transaction scoped to the user', async () => {
    repositoryMock.deleteTransaction.mockResolvedValue({ count: 1 });

    await expect(
      service.deleteTransaction(transactionId, userId),
    ).resolves.toBeUndefined();

    expect(repositoryMock.deleteTransaction).toHaveBeenCalledWith(
      transactionId,
      userId,
    );
  });

  test('Should throw NotFoundException when deleting a transaction that is not found', async () => {
    repositoryMock.deleteTransaction.mockResolvedValue({ count: 0 });

    await expect(
      service.deleteTransaction(transactionId, userId),
    ).rejects.toThrow(NotFoundException);
  });
});
