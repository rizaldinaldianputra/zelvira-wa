import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export interface Campaign {
  id: string;
  name: string;
  messageTemplate: string;
  targetType: 'ALL' | 'SELECTED' | 'GROUP';
  targetGroupId?: string;
  status: 'DRAFT' | 'SCHEDULED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  scheduledAt?: string;
  createdAt: string;
}

let mockCampaigns: Campaign[] = [
  { id: '1', name: 'Promo Ramadhan', messageTemplate: 'Halo {{name}}, diskon 50% untukmu!', targetType: 'ALL', status: 'COMPLETED', createdAt: new Date().toISOString() },
];

const fetchCampaigns = async (): Promise<Campaign[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return [...mockCampaigns];
};

const createCampaign = async (campaign: Omit<Campaign, 'id' | 'createdAt' | 'status'>): Promise<Campaign> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const newCampaign: Campaign = {
    ...campaign,
    id: Math.random().toString(36).substring(7),
    status: campaign.scheduledAt ? 'SCHEDULED' : 'RUNNING',
    createdAt: new Date().toISOString(),
  };
  mockCampaigns.push(newCampaign);
  return newCampaign;
};

export function useCampaigns() {
  return useQuery({
    queryKey: ['campaigns'],
    queryFn: fetchCampaigns,
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
}
