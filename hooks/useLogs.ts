import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';

export interface MessageLog {
  id: number;
  direction: 'IN' | 'OUT';       // IN = incoming, OUT = outgoing
  targetNumber: string;
  messageContent: string;
  status: 'SENT' | 'FAILED' | 'PENDING' | 'RECEIVED';
  sourceLabel: string;            // e.g. "Manual Chat", "Campaign Promo"
  errorReason: string | null;
  sentAt: string;                 // ISO datetime
  createdAt: string;
}

const fetchLogs = async (status?: string, direction?: string): Promise<MessageLog[]> => {
  const params: Record<string, string> = {};
  if (status && status !== 'all') params.status = status;
  if (direction && direction !== 'all') params.direction = direction;

  const response = await apiClient.get('/v1/message-logs', { params });

  // Backend may return array directly or wrapped in data/content
  const raw = response.data;
  if (Array.isArray(raw)) return raw;
  if (raw?.content && Array.isArray(raw.content)) return raw.content;
  if (raw?.data && Array.isArray(raw.data)) return raw.data;
  return [];
};

export function useLogs(status?: string, direction?: string) {
  return useQuery({
    queryKey: ['logs', status, direction],
    queryFn: () => fetchLogs(status, direction),
    refetchInterval: 10_000, // Auto-refresh every 10 seconds
    staleTime: 5_000,
  });
}
