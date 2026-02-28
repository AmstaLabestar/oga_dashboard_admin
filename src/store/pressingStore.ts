import { create } from 'zustand';
import { PressingTicket, PressingKPIs } from '../types';
import { pressingService } from '../services/pressingService';

interface PressingState {
    tickets: PressingTicket[];
    kpis: PressingKPIs | null;
    isLoading: boolean;
    error: string | null;
    fetchTickets: () => Promise<void>;
    fetchKPIs: () => Promise<void>;
    clearError: () => void;
}

export const usePressingStore = create<PressingState>((set) => ({
    tickets: [],
    kpis: null,
    isLoading: false,
    error: null,

    fetchTickets: async () => {
        set({ isLoading: true, error: null });
        try {
            const data = await pressingService.getAll();
            set({ tickets: data, isLoading: false });
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    fetchKPIs: async () => {
        try {
            const kpis = await pressingService.getKPIs();
            set({ kpis });
        } catch (err: any) {
            set({ error: err.message });
        }
    },

    clearError: () => set({ error: null }),
}));

// Selectors
export const selectPressingByStatus =
    (status: PressingTicket['status']) => (state: PressingState) =>
        state.tickets.filter((t) => t.status === status);
