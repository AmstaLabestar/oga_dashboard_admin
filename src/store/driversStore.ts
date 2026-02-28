import { create } from 'zustand';
import { Driver, DriverFilterOptions, DriverStatus } from '../types';
import { driversService } from '../services/driversService';

interface DriversState {
    drivers: Driver[];
    isLoading: boolean;
    error: string | null;
    filters: DriverFilterOptions;
    selectedDriverId: string | null;
    // Actions
    fetchDrivers: () => Promise<void>;
    toggleDriverStatus: (id: string) => Promise<void>;
    setFilters: (filters: DriverFilterOptions) => void;
    selectDriver: (id: string | null) => void;
    clearError: () => void;
}

export const useDriversStore = create<DriversState>((set, get) => ({
    drivers: [],
    isLoading: false,
    error: null,
    filters: {},
    selectedDriverId: null,

    fetchDrivers: async () => {
        set({ isLoading: true, error: null });
        try {
            const data = await driversService.getAll(get().filters);
            set({ drivers: data, isLoading: false });
        } catch (err: any) {
            set({ error: err.message ?? 'Erreur inconnue', isLoading: false });
        }
    },

    toggleDriverStatus: async (id: string) => {
        try {
            const updated = await driversService.toggleStatus(id);
            set((state) => ({
                drivers: state.drivers.map((d) => (d.id === id ? updated : d)),
            }));
        } catch (err: any) {
            set({ error: err.message ?? 'Erreur lors de la mise à jour' });
        }
    },

    setFilters: (filters: DriverFilterOptions) => {
        set({ filters });
    },

    selectDriver: (id: string | null) => set({ selectedDriverId: id }),

    clearError: () => set({ error: null }),
}));

// Selectors (stable references, avoid component-level recomputation)
export const selectActiveDrivers = (state: DriversState) =>
    state.drivers.filter((d) => d.status === DriverStatus.ACTIF);

export const selectDriverById = (id: string) => (state: DriversState) =>
    state.drivers.find((d) => d.id === id);

export const selectDriverStats = (state: DriversState) => ({
    total: state.drivers.length,
    active: state.drivers.filter((d) => d.status === DriverStatus.ACTIF).length,
    inactive: state.drivers.filter((d) => d.status === DriverStatus.DESACTIVE).length,
    withActiveCourse: state.drivers.filter((d) => d.activeCourseId !== null).length,
});
