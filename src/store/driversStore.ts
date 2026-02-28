import { create } from 'zustand';
import { Driver, DriverFilterOptions, DriverStatus } from '../types';
import { driversService } from '../services/driversService';
import { toUserMessage } from '../utils/errors';

interface DriversState {
  drivers: Driver[];
  isLoading: boolean;
  isToggling: boolean;
  error: string | null;
  filters: DriverFilterOptions;
  selectedDriverId: string | null;
  fetchDrivers: () => Promise<void>;
  toggleDriverStatus: (id: string) => Promise<void>;
  setFilters: (filters: DriverFilterOptions) => void;
  selectDriver: (id: string | null) => void;
  clearError: () => void;
}

export const useDriversStore = create<DriversState>((set, get) => ({
  drivers: [],
  isLoading: false,
  isToggling: false,
  error: null,
  filters: {},
  selectedDriverId: null,

  fetchDrivers: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await driversService.getAll(get().filters);
      set({ drivers: data, isLoading: false });
    } catch (err: unknown) {
      set({ error: toUserMessage(err), isLoading: false });
    }
  },

  toggleDriverStatus: async (id: string) => {
    set({ isToggling: true, error: null });
    try {
      const updated = await driversService.toggleStatus(id);
      set((state) => ({
        drivers: state.drivers.map((driver) => (driver.id === id ? updated : driver)),
        isToggling: false,
      }));
    } catch (err: unknown) {
      set({ error: toUserMessage(err), isToggling: false });
    }
  },

  setFilters: (filters) => {
    set({ filters });
  },

  selectDriver: (id) => set({ selectedDriverId: id }),

  clearError: () => set({ error: null }),
}));

export const selectActiveDrivers = (state: DriversState) =>
  state.drivers.filter((driver) => driver.status === DriverStatus.ACTIF);

export const selectDriverById = (id: string) => (state: DriversState) =>
  state.drivers.find((driver) => driver.id === id);

export const selectDriverStats = (state: DriversState) => ({
  total: state.drivers.length,
  active: state.drivers.filter((driver) => driver.status === DriverStatus.ACTIF).length,
  inactive: state.drivers.filter((driver) => driver.status === DriverStatus.DESACTIVE).length,
  withActiveCourse: state.drivers.filter((driver) => driver.activeCourseId !== null).length,
});
