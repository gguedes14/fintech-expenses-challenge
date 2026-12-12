import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard, type JwtPayload } from '../auth/guard/jwt-auth.guard';
import { DashboardService } from './dashboard.service';
import { QueryDashboardDto } from './dto/query-dashboard.dto';
import { DashboardResponse } from './interfaces/dashboard-response.interface';

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  getDashboard(
    @CurrentUser() user: JwtPayload,
    @Query() query: QueryDashboardDto,
  ): Promise<DashboardResponse> {
    return this.dashboardService.getDashboard(user.sub, query);
  }
}
