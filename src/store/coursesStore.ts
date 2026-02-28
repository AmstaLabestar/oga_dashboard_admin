import { create } from 'zustand';
import { Course, CourseFilterOptions, CourseStatus, DashboardKPIs } from '../types';
import { coursesService } from '../services/coursesService';

interface CoursesState {
    courses: Course[];
    kpis: DashboardKPIs | null;
    isLoading: boolean;
    isKPILoading: boolean;
    error: string | null;
    filters: CourseFilterOptions;
    selectedCourseId: string | null;
    // Actions
    fetchCourses: () => Promise<void>;
    fetchKPIs: () => Promise<void>;
    setFilters: (filters: CourseFilterOptions) => void;
    selectCourse: (id: string | null) => void;
    clearError: () => void;
}

export const useCoursesStore = create<CoursesState>((set, get) => ({
    courses: [],
    kpis: null,
    isLoading: false,
    isKPILoading: false,
    error: null,
    filters: {},
    selectedCourseId: null,

    fetchCourses: async () => {
        set({ isLoading: true, error: null });
        try {
            const data = await coursesService.getAll(get().filters);
            set({ courses: data, isLoading: false });
        } catch (err: any) {
            set({ error: err.message ?? 'Erreur inconnue', isLoading: false });
        }
    },

    fetchKPIs: async () => {
        set({ isKPILoading: true });
        try {
            const kpis = await coursesService.getTodayKPIs();
            set({ kpis, isKPILoading: false });
        } catch (err: any) {
            set({ error: err.message, isKPILoading: false });
        }
    },

    setFilters: (filters: CourseFilterOptions) => set({ filters }),
    selectCourse: (id: string | null) => set({ selectedCourseId: id }),
    clearError: () => set({ error: null }),
}));

// Selectors
export const selectCoursesByStatus = (status: CourseStatus) => (state: CoursesState) =>
    state.courses.filter((c) => c.status === status);

export const selectCourseById = (id: string) => (state: CoursesState) =>
    state.courses.find((c) => c.id === id);
