import { api } from '../client';
import type {
  Dashboard,
  DashboardPeriod,
} from '../../types/dashboard/dashboard';

export async function getDashboard(
  period: DashboardPeriod,
): Promise<Dashboard> {
  const params = Object.fromEntries(
    Object.entries(period).filter(([, value]) => value),
  );

  const { data } = await api.get<Dashboard>('/dashboard', { params });

  return data;
}
