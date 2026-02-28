import { useEffect, useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useDriversStore } from '../store/driversStore';

export const useDrivers = () => {
  const {
    drivers,
    isLoading,
    isToggling,
    error,
    filters,
    fetchDrivers,
    toggleDriverStatus,
    setFilters,
    selectDriver,
    clearError,
  } = useDriversStore(
    useShallow((state) => ({
      drivers: state.drivers,
      isLoading: state.isLoading,
      isToggling: state.isToggling,
      error: state.error,
      filters: state.filters,
      fetchDrivers: state.fetchDrivers,
      toggleDriverStatus: state.toggleDriverStatus,
      setFilters: state.setFilters,
      selectDriver: state.selectDriver,
      clearError: state.clearError,
    }))
  );

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers, filters]);

  const handleToggle = useCallback((id: string) => toggleDriverStatus(id), [toggleDriverStatus]);

  const handleSelect = useCallback((id: string | null) => selectDriver(id), [selectDriver]);

  return {
    drivers,
    isLoading,
    isToggling,
    error,
    filters,
    handleToggle,
    handleSelect,
    setFilters,
    clearError,
    refresh: fetchDrivers,
  };
};
