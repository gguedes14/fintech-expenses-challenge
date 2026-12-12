import { Injectable } from '@nestjs/common';
import { Prisma, TransactionType } from '../../generated/prisma/client';
import { PrismaService } from '../database/prisma.service';

export interface Period {
  startDate?: Date;
  endDate?: Date;
}

export interface TypeTotal {
  type: TransactionType;
  total: Prisma.Decimal;
}

export interface CategoryTotal {
  categoryId: string;
  total: Prisma.Decimal;
}

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  private buildWhere(
    userId: string,
    period: Period,
  ): Prisma.TransactionWhereInput {
    return {
      userId,
      deletedAt: null,
      date: { gte: period.startDate, lte: period.endDate },
    };
  }

  async sumByType(userId: string, period: Period): Promise<TypeTotal[]> {
    const rows = await this.prisma.transaction.groupBy({
      by: ['type'],
      where: this.buildWhere(userId, period),
      _sum: { amount: true },
    });

    return rows.map((row) => ({
      type: row.type,
      total: row._sum.amount ?? new Prisma.Decimal(0),
    }));
  }

  async sumExpensesByCategory(
    userId: string,
    period: Period,
    take: number,
  ): Promise<CategoryTotal[]> {
    const rows = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        ...this.buildWhere(userId, period),
        type: TransactionType.EXPENSE,
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take,
    });

    return rows.map((row) => ({
      categoryId: row.categoryId,
      total: row._sum.amount ?? new Prisma.Decimal(0),
    }));
  }

  findCategoryNames(
    userId: string,
    ids: string[],
  ): Promise<{ id: string; name: string }[]> {
    return this.prisma.category.findMany({
      where: { userId, id: { in: ids } },
      select: { id: true, name: true },
    });
  }
}
