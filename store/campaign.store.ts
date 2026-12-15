import { create } from 'zustand';
import { Contact } from '../types/contact';

interface CampaignDraftState {
  selectedContacts: Contact[];
  setSelectedContacts: (contacts: Contact[]) => void;
  clearDraft: () => void;
}

export const useCampaignStore = create<CampaignDraftState>((set) => ({
  selectedContacts: [],
  setSelectedContacts: (contacts) => set({ selectedContacts: contacts }),
  clearDraft: () => set({ selectedContacts: [] }),
}));
