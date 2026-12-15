import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';

export interface Group {
  id: string;
  name: string;
  description?: string;
  contactCount: number;
  isActive?: boolean;
  createdAt: string;
}

const fetchGroups = async (): Promise<Group[]> => {
  const { data } = await apiClient.get('/v1/contactgroups');
  return data.map((g: any) => ({
    ...g,
    contactCount: g.contactCount || 0,
  }));
};

const createGroup = async (group: Omit<Group, 'id' | 'createdAt' | 'contactCount'>): Promise<Group> => {
  const { data } = await apiClient.post('/v1/contactgroups', group);
  return data;
};

const deleteGroup = async (id: string): Promise<void> => {
  await apiClient.delete(`/v1/contactgroups/${id}`);
};

const updateGroup = async (group: Partial<Group> & { id: string }): Promise<Group> => {
  const { data } = await apiClient.put(`/v1/contactgroups/${group.id}`, group);
  return data;
};

export function useGroups() {
  return useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
}

export function useDeleteGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
}

export function useUpdateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
}
