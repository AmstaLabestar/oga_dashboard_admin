import { useEffect, useMemo } from 'react';
import { useCoursesStore } from '../store/coursesStore';

/**
 * Container hook for courses + KPIs.
 * useMemo protects expensive computations from running on every render.
 */
export const useCourses = () => {
    const {
        courses,
        kpis,
        isLoading,
        isKPILoading,
        error,
        filters,
        fetchCourses,
        fetchKPIs,
        setFilters,
        selectCourse,
        clearError,
    } = useCoursesStore();

    useEffect(() => {
        fetchCourses();
    }, [filters]);

    useEffect(() => {
        fetchKPIs();
    }, []);

    // Derived data — computed only when `courses` changes, not on every render
    const coursesByStatus = useMemo(() => {
        return {
            disponible: courses.filter((c) => c.status === 'disponible'),
            en_attente: courses.filter((c) => c.status === 'en_attente'),
            en_cours: courses.filter((c) => c.status === 'en_cours'),
            terminee: courses.filter((c) => c.status === 'terminee'),
            refusee: courses.filter((c) => c.status === 'refusee'),
        };
    }, [courses]);

    const uniqueQuartiers = useMemo(
        () => [...new Set(courses.map((c) => c.quartier))].sort(),
        [courses]
    );

    return {
        courses,
        coursesByStatus,
        uniqueQuartiers,
        kpis,
        isLoading,
        isKPILoading,
        error,
        filters,
        setFilters,
        selectCourse,
        clearError,
        refresh: fetchCourses,
        refreshKPIs: fetchKPIs,
    };
};
