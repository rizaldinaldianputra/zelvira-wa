import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Contact } from '../types/contact';

// Mock data
let mockContacts: Contact[] = [
  { id: '1', name: 'John Doe', phone: '+1234567890', groupName: 'VIP', createdAt: new Date().toISOString() },
  { id: '2', name: 'Jane Smith', phone: '+0987654321', groupName: 'General', createdAt: new Date().toISOString() },
];

// In a real app, you would use apiClient.get('/contacts') etc.
const fetchContacts = async (): Promise<Contact[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return [...mockContacts];
};

const createContact = async (contact: Omit<Contact, 'id' | 'createdAt'>): Promise<Contact> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const newContact = {
    ...contact,
    id: Math.random().toString(36).substring(7),
    createdAt: new Date().toISOString(),
  };
  mockContacts.push(newContact);
  return newContact;
};

const deleteContact = async (id: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  mockContacts = mockContacts.filter((c) => c.id !== id);
};

export function useContacts() {
  return useQuery({
    queryKey: ['contacts'],
    queryFn: fetchContacts,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}
