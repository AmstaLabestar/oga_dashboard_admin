import { create } from 'zustand';
import { Course, CourseFilterOptions, CourseStatus, DashboardKPIs } from '../types';
import { coursesService } from '../services/coursesService';
import { toUserMessage } from '../utils/errors';

interface CoursesState {
  courses: Course[];
  kpis: DashboardKPIs | null;
  isLoading: boolean;
  isKPILoading: boolean;
  error: string | null;
  filters: CourseFilterOptions;
  selectedCourseId: string | null;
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
    } catch (err: unknown) {
      set({ error: toUserMessage(err), isLoading: false });
    }
  },

  fetchKPIs: async () => {
    set({ isKPILoading: true, error: null });
    try {
      const kpis = await coursesService.getTodayKPIs();
      set({ kpis, isKPILoading: false });
    } catch (err: unknown) {
      set({ error: toUserMessage(err), isKPILoading: false });
    }
  },

  setFilters: (filters) => set({ filters }),
  selectCourse: (id) => set({ selectedCourseId: id }),
  clearError: () => set({ error: null }),
}));

export const selectCoursesByStatus = (status: CourseStatus) => (state: CoursesState) =>
  state.courses.filter((course) => course.status === status);

export const selectCourseById = (id: string) => (state: CoursesState) =>
  state.courses.find((course) => course.id === id);
