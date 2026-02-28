import { useEffect, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useCoursesStore } from '../store/coursesStore';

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
  } = useCoursesStore(
    useShallow((state) => ({
      courses: state.courses,
      kpis: state.kpis,
      isLoading: state.isLoading,
      isKPILoading: state.isKPILoading,
      error: state.error,
      filters: state.filters,
      fetchCourses: state.fetchCourses,
      fetchKPIs: state.fetchKPIs,
      setFilters: state.setFilters,
      selectCourse: state.selectCourse,
      clearError: state.clearError,
    }))
  );

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses, filters]);

  useEffect(() => {
    fetchKPIs();
  }, [fetchKPIs]);

  const coursesByStatus = useMemo(
    () => ({
      disponible: courses.filter((course) => course.status === 'disponible'),
      en_attente: courses.filter((course) => course.status === 'en_attente'),
      en_cours: courses.filter((course) => course.status === 'en_cours'),
      terminee: courses.filter((course) => course.status === 'terminee'),
      refusee: courses.filter((course) => course.status === 'refusee'),
    }),
    [courses]
  );

  const uniqueQuartiers = useMemo(
    () => [...new Set(courses.map((course) => course.quartier))].sort(),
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
