import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../database/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

interface TransactionFilters {
  type?: 'INCOME' | 'EXPENSE';
  categoryId?: string;
  startDate?: Date;
  endDate?: Date;
}

const transactionSelect = {
  id: true,
  description: true,
  amount: true,
  type: true,
  date: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true } },
} satisfies Prisma.TransactionSelect;

@Injectable()
export class TransactionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createTransaction(data: CreateTransactionDto, userId: string) {
    return this.prisma.transaction.create({
      data: { ...data, date: new Date(data.date), userId },
    });
  }

  async findAllByUserId(
    userId: string,
    filters: TransactionFilters,
    page: number,
    limit: number,
  ) {
    return this.prisma.transaction.findMany({
      where: {
        userId,
        type: filters.type,
        categoryId: filters.categoryId,
        date: {
          gte: filters.startDate,
          lte: filters.endDate,
        },
        deletedAt: null,
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      select: transactionSelect,
    });
  }

  async countByUserId(userId: string, filters: TransactionFilters) {
    return this.prisma.transaction.count({
      where: {
        userId,
        type: filters.type,
        categoryId: filters.categoryId,
        date: {
          gte: filters.startDate,
          lte: filters.endDate,
        },
        deletedAt: null,
      },
    });
  }

  async findById(id: string, userId: string) {
    return this.prisma.transaction.findFirst({
      where: {
        id,
        userId,
        deletedAt: null,
      },
      select: transactionSelect
    });
  }

  async updateTransaction(
    id: string,
    userId: string,
    data: UpdateTransactionDto,
  ) {
    return this.prisma.transaction.updateMany({
      where: {
        id,
        userId,
        deletedAt: null,
      },
      data: { ...data, date: data.date ? new Date(data.date) : undefined },
    });
  }

  async deleteTransaction(id: string, userId: string) {
    return this.prisma.transaction.updateMany({
      where: {
        id,
        userId,
        deletedAt: null,
      },
      data: { deletedAt: new Date() },
    });
  }
}
