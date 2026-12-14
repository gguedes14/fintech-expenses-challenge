import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getDashboard } from '../api/dashboard/dashboard';
import type { DashboardPeriod } from '../types/dashboard/dashboard';

export function useDashboard(period: DashboardPeriod) {
  return useQuery({
    queryKey: ['dashboard', period],
    queryFn: () => getDashboard(period),
    placeholderData: keepPreviousData,
  });
}
