import { create } from 'zustand';
import { Ticket, TicketKPIs, TicketStatus } from '../types';
import { ticketsService } from '../services/ticketsService';

interface TicketsState {
    tickets: Ticket[];
    kpis: TicketKPIs | null;
    isLoading: boolean;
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
    error: null,
    activeTab: 'pending',

    fetchTickets: async () => {
        set({ isLoading: true, error: null });
        try {
            const data = await ticketsService.getAll();
            set({ tickets: data, isLoading: false });
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    fetchKPIs: async () => {
        try {
            const kpis = await ticketsService.getKPIs();
            set({ kpis });
        } catch (err: any) {
            set({ error: err.message });
        }
    },

    setActiveTab: (tab: TicketStatus) => set({ activeTab: tab }),
    clearError: () => set({ error: null }),
}));

// Selectors
export const selectTicketsByStatus = (status: TicketStatus) => (state: TicketsState) =>
    state.tickets.filter((t) => t.status === status);
