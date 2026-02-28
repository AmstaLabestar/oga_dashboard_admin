import { create } from 'zustand';
import { PressingTicket, PressingKPIs } from '../types';
import { pressingService } from '../services/pressingService';
import { toUserMessage } from '../utils/errors';

interface PressingState {
  tickets: PressingTicket[];
  kpis: PressingKPIs | null;
  isLoading: boolean;
  isKPILoading: boolean;
  error: string | null;
  fetchTickets: () => Promise<void>;
  fetchKPIs: () => Promise<void>;
  clearError: () => void;
}

export const usePressingStore = create<PressingState>((set) => ({
  tickets: [],
  kpis: null,
  isLoading: false,
  isKPILoading: false,
  error: null,

  fetchTickets: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await pressingService.getAll();
      set({ tickets: data, isLoading: false });
    } catch (err: unknown) {
      set({ error: toUserMessage(err), isLoading: false });
    }
  },

  fetchKPIs: async () => {
    set({ isKPILoading: true, error: null });
    try {
      const kpis = await pressingService.getKPIs();
      set({ kpis, isKPILoading: false });
    } catch (err: unknown) {
      set({ error: toUserMessage(err), isKPILoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

export const selectPressingByStatus =
  (status: PressingTicket['status']) => (state: PressingState) =>
    state.tickets.filter((ticket) => ticket.status === status);
