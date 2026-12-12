import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, TransactionType } from '../../generated/prisma/client';
import {
  DashboardRepository,
  Period,
  TypeTotal,
} from './dashboard.repository';
import { QueryDashboardDto } from './dto/query-dashboard.dto';
import { DashboardResponse } from './interfaces/dashboard-response.interface';

const TOP_CATEGORIES_LIMIT = 3;

const totalOf = (rows: TypeTotal[], type: TransactionType): Prisma.Decimal =>
  rows.find((row) => row.type === type)?.total ?? new Prisma.Decimal(0);

@Injectable()
export class DashboardService {
  constructor(private readonly dashboardRepository: DashboardRepository) {}

  async getDashboard(
    userId: string,
    query: QueryDashboardDto,
  ): Promise<DashboardResponse> {
    const period: Period = {
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
    };

    if (
      period.startDate &&
      period.endDate &&
      period.startDate > period.endDate
    ) {
      throw new BadRequestException(
        'start date cannot be greater than end date',
      );
    }

    const [allTime, inPeriod, topExpenses] = await Promise.all([
      this.dashboardRepository.sumByType(userId, {}),
      this.dashboardRepository.sumByType(userId, period),
      this.dashboardRepository.sumExpensesByCategory(
        userId,
        period,
        TOP_CATEGORIES_LIMIT,
      ),
    ]);

    const categories = await this.dashboardRepository.findCategoryNames(
      userId,
      topExpenses.map((item) => item.categoryId),
    );
    const names = new Map(categories.map((item) => [item.id, item.name]));

    const balance = totalOf(allTime, TransactionType.INCOME).minus(
      totalOf(allTime, TransactionType.EXPENSE),
    );

    return {
      balance: balance.toFixed(2),
      totalIncome: totalOf(inPeriod, TransactionType.INCOME).toFixed(2),
      totalExpense: totalOf(inPeriod, TransactionType.EXPENSE).toFixed(2),
      topExpenseCategories: topExpenses.map((item) => ({
        categoryId: item.categoryId,
        name: names.get(item.categoryId) ?? 'Unknown',
        total: item.total.toFixed(2),
      })),
    };
  }
}
