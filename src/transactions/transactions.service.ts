import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CategoriesService } from '../categories/categories.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { QueryTransactionsDto } from './dto/query-transactions.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { TransactionsRepository } from './transactions.repository';

@Injectable()
export class TransactionsService {
  constructor(
    private readonly transactionsRepository: TransactionsRepository,
    private readonly categoriesService: CategoriesService,
  ) {}

  async createTransaction(userId: string, data: CreateTransactionDto) {
    await this.categoriesService.getCategoryById(data.categoryId, userId);

    return this.transactionsRepository.createTransaction(data, userId);
  }

  async getAllTransactionsByUser(userId: string, query: QueryTransactionsDto) {
    const { page, limit, type, categoryId } = query;
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    if (startDate && endDate && startDate > endDate) {
      throw new BadRequestException('start date cannot be greater than end date');
    }

    const filters = {
      type,
      categoryId,
      startDate,
      endDate,
    };

    const [items, total] = await Promise.all([
      this.transactionsRepository.findAllByUserId(userId, filters, page, limit),
      this.transactionsRepository.countByUserId(userId, filters),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getTransactionById(id: string, userId: string) {
    const transaction = await this.transactionsRepository.findById(id, userId);

    if (!transaction) {
      throw new NotFoundException(`Transaction not found`);
    }

    return transaction;
  }

  async updateTransaction(id: string, userId: string, data: UpdateTransactionDto) {
    if (data.categoryId) {
      await this.categoriesService.getCategoryById(data.categoryId, userId);
    }

    const { count } = await this.transactionsRepository.updateTransaction(id, userId, data);

    if (count === 0) {
      throw new NotFoundException(`Transaction not found`);
    }

    return this.getTransactionById(id, userId);
  }

  async deleteTransaction(id: string, userId: string): Promise<void> {
    const { count } = await this.transactionsRepository.deleteTransaction(id, userId);

    if (count === 0) {
      throw new NotFoundException(`Transaction not found`);
    }
  }
}
