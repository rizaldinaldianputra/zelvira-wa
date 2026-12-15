import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface IncomingMessage {
  id: string;
  text: string;
  from: string;       // e.g. "628123456789@c.us"
  sender: 'me' | 'contact';
  timestamp: string;
  mediaUrl?: string;
  mediaType?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  mediaUrl?: string;
  mediaType?: string;
  sender: 'me' | 'contact';
  timestamp: string;
}

interface ChatState {
  // Map from phone number (formatted, e.g. "628123456789@c.us") → unread count
  unreadCounts: Record<string, number>;
  // Map from phone number -> list of unread message objects
  unreadMessages: Record<string, IncomingMessage[]>;
  // Total unread messages
  totalUnread: number;
  
  // Active Chat Drawer State
  activeContactPhone: string | null;
  activeChatMessages: ChatMessage[];
  setActiveContactPhone: (phone: string | null) => void;
  setActiveChatMessages: (msgs: ChatMessage[]) => void;
  addActiveChatMessage: (msg: ChatMessage) => void;

  // Add an incoming message (increments unread for that contact)
  addIncomingMessage: (msg: IncomingMessage) => void;
  // Mark messages as read for a contact (resets their count)
  markAsRead: (phone: string) => void;
  // Reset all counts
  clearAll: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      unreadCounts: {},
      unreadMessages: {},
      totalUnread: 0,
      activeContactPhone: null,
      activeChatMessages: [],

      setActiveContactPhone: (phone) => set({ activeContactPhone: phone }),
      setActiveChatMessages: (msgs) => set({ activeChatMessages: msgs }),
      addActiveChatMessage: (msg) => set((state) => {
        // Prevent duplicates
        if (state.activeChatMessages.some(m => m.id === msg.id)) return state;
        return { activeChatMessages: [...state.activeChatMessages, msg] };
      }),

      addIncomingMessage: (msg) =>
        set((state) => {
          const key = msg.from;
          const prev = state.unreadCounts[key] ?? 0;
          const newCounts = { ...state.unreadCounts, [key]: prev + 1 };

          const prevMsgs = state.unreadMessages[key] || [];
          const newMessages = { ...state.unreadMessages, [key]: [...prevMsgs, msg] };

          const total = Object.values(newCounts).reduce((a, b) => a + b, 0);
          return { unreadCounts: newCounts, unreadMessages: newMessages, totalUnread: total };
        }),

      markAsRead: (phone) =>
        set((state) => {
          // Normalize phone to @c.us format
          let key = phone.replace(/[\s\-\+\(\)]/g, '');
          if (key.startsWith('0')) key = '62' + key.substring(1);
          if (!key.endsWith('@c.us')) key += '@c.us';

          const newCounts = { ...state.unreadCounts };
          delete newCounts[key];
          const newMessages = { ...state.unreadMessages };
          delete newMessages[key];

          const total = Object.values(newCounts).reduce((a, b) => a + b, 0);
          return { unreadCounts: newCounts, unreadMessages: newMessages, totalUnread: total };
        }),

      clearAll: () => set({ unreadCounts: {}, totalUnread: 0 }),
    }),
    {
      name: 'chat-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist unread counts, not the active chat drawer state
      partialize: (state) => ({ 
        unreadCounts: state.unreadCounts, 
        unreadMessages: state.unreadMessages, 
        totalUnread: state.totalUnread 
      }),
    }
  )
);
