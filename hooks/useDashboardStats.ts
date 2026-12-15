import { useQuery } from '@tanstack/react-query';

export interface DashboardStats {
  totalContacts: number;
  totalCampaigns: number;
  messagesSentToday: number;
  failedMessages: number;
  activeScheduleCount: number;
}

const mockStats: DashboardStats = {
  totalContacts: 1450,
  totalCampaigns: 24,
  messagesSentToday: 320,
  failedMessages: 12,
  activeScheduleCount: 3,
};

const fetchStats = async (): Promise<DashboardStats> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return mockStats;
};

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchStats,
  });
}
