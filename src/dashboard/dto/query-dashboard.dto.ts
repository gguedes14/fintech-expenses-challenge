import { IsISO8601, IsOptional } from 'class-validator';

export class QueryDashboardDto {
  @IsOptional()
  @IsISO8601({ strict: true })
  startDate?: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  endDate?: string;
}
