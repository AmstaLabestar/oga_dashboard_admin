import { Course, CourseFilterOptions, CourseStatus } from '../types';
import { mockCourses } from '../data/mockData';

let courses: Course[] = [...mockCourses];
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const coursesService = {
    async getAll(filters?: CourseFilterOptions): Promise<Course[]> {
        await delay(350 + Math.random() * 150);

        let result = [...courses];

        if (filters?.status) result = result.filter((c) => c.status === filters.status);
        if (filters?.type) result = result.filter((c) => c.type === filters.type);
        if (filters?.quartier) result = result.filter((c) => c.quartier === filters.quartier);
        if (filters?.dateFrom) {
            result = result.filter((c) => c.createdAt >= filters.dateFrom!);
        }
        if (filters?.dateTo) {
            result = result.filter((c) => c.createdAt <= filters.dateTo!);
        }

        return result;
    },

    async getById(id: string): Promise<Course | null> {
        await delay(200);
        return courses.find((c) => c.id === id) ?? null;
    },

    async getTodayKPIs() {
        await delay(300);

        const todayBase = new Date().toISOString().split('T')[0];
        const todayCourses = courses.filter((c) => c.createdAt.startsWith(todayBase));

        const disponible = courses.filter((c) => c.status === CourseStatus.DISPONIBLE).length;
        const en_attente = courses.filter((c) => c.status === CourseStatus.EN_ATTENTE).length;
        const en_cours = courses.filter((c) => c.status === CourseStatus.EN_COURS).length;
        const terminee = todayCourses.filter((c) => c.status === CourseStatus.TERMINEE).length;
        const refusee = todayCourses.filter((c) => c.status === CourseStatus.REFUSEE).length;

        const total = terminee + refusee;
        const acceptanceRate = total === 0 ? 0 : Math.round((terminee / total) * 100);

        // avg start time: accepted -> started (in minutes)
        const startTimes = todayCourses
            .filter((c) => c.acceptedAt && c.startedAt)
            .map((c) => {
                const accepted = new Date(c.acceptedAt!).getTime();
                const started = new Date(c.startedAt!).getTime();
                return (started - accepted) / 60000;
            });
        const avgStartTime =
            startTimes.length === 0
                ? 0
                : Math.round(startTimes.reduce((a, b) => a + b, 0) / startTimes.length);

        const revenueToday = todayCourses
            .filter((c) => c.status === CourseStatus.TERMINEE)
            .reduce((sum, c) => sum + c.price, 0);

        const commissionToday = Math.round(revenueToday * 0.1);

        return {
            totalCoursesDisponible: disponible,
            totalCoursesEnAttente: en_attente,
            totalCoursesEnCours: en_cours,
            totalCoursesTerminees: terminee,
            acceptanceRate,
            avgStartTime,
            revenueToday,
            commissionToday,
        };
    },
};
