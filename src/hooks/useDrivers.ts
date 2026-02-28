import { useEffect, useCallback } from 'react';
import { useDriversStore } from '../store/driversStore';

/**
 * Container hook for drivers data.
 * Components should subscribe only to what they need from the store.
 */
export const useDrivers = () => {
    const {
        drivers,
        isLoading,
        error,
        filters,
        fetchDrivers,
        toggleDriverStatus,
        setFilters,
        selectDriver,
        clearError,
    } = useDriversStore();

    useEffect(() => {
        fetchDrivers();
    }, [filters]); // Re-fetch when filters change

    // Stable callback references to prevent child re-renders
    const handleToggle = useCallback(
        (id: string) => toggleDriverStatus(id),
        [toggleDriverStatus]
    );

    const handleSelect = useCallback(
        (id: string | null) => selectDriver(id),
        [selectDriver]
    );

    return {
        drivers,
        isLoading,
        error,
        filters,
        handleToggle,
        handleSelect,
        setFilters,
        clearError,
        refresh: fetchDrivers,
    };
};
