import { create } from 'zustand';
import { Ticket, TicketKPIs, TicketStatus } from '../types';
import { ticketsService } from '../services/ticketsService';
import { toUserMessage } from '../utils/errors';

interface TicketsState {
  tickets: Ticket[];
  kpis: TicketKPIs | null;
  isLoading: boolean;
  isKPILoading: boolean;
  error: string | null;
  activeTab: TicketStatus;
  fetchTickets: () => Promise<void>;
  fetchKPIs: () => Promise<void>;
  setActiveTab: (tab: TicketStatus) => void;
  clearError: () => void;
}

export const useTicketsStore = create<TicketsState>((set) => ({
  tickets: [],
  kpis: null,
  isLoading: false,
  isKPILoading: false,
  error: null,
  activeTab: 'pending',

  fetchTickets: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await ticketsService.getAll();
      set({ tickets: data, isLoading: false });
    } catch (err: unknown) {
      set({ error: toUserMessage(err), isLoading: false });
    }
  },

  fetchKPIs: async () => {
    set({ isKPILoading: true, error: null });
    try {
      const kpis = await ticketsService.getKPIs();
      set({ kpis, isKPILoading: false });
    } catch (err: unknown) {
      set({ error: toUserMessage(err), isKPILoading: false });
    }
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  clearError: () => set({ error: null }),
}));

export const selectTicketsByStatus = (status: TicketStatus) => (state: TicketsState) =>
  state.tickets.filter((ticket) => ticket.status === status);
