import { Driver, DriverFilterOptions, DriverStatus } from '../types';
import { mockDrivers } from '../data/mockData';

// Simulate an in-memory mutable store (would be replaced by API calls)
let drivers: Driver[] = [...mockDrivers];

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

const maybeThrow = () => {
    if (Math.random() < 0.03) throw new Error('Erreur réseau simulée');
};

// ============================================================
export const driversService = {
    async getAll(filters?: DriverFilterOptions): Promise<Driver[]> {
        await delay(300 + Math.random() * 200);
        maybeThrow();

        let result = [...drivers];

        if (filters?.status) {
            result = result.filter((d) => d.status === filters.status);
        }
        if (filters?.vehicleType) {
            result = result.filter((d) => d.vehicleType === filters.vehicleType);
        }
        if (filters?.search) {
            const q = filters.search.toLowerCase();
            result = result.filter(
                (d) =>
                    d.name.toLowerCase().includes(q) ||
                    d.phone.includes(q) ||
                    d.zone.toLowerCase().includes(q)
            );
        }

        return result;
    },

    async getById(id: string): Promise<Driver | null> {
        await delay(200);
        return drivers.find((d) => d.id === id) ?? null;
    },

    async toggleStatus(id: string): Promise<Driver> {
        await delay(400);
        maybeThrow();

        const index = drivers.findIndex((d) => d.id === id);
        if (index === -1) throw new Error(`Driver ${id} not found`);

        drivers[index] = {
            ...drivers[index],
            status:
                drivers[index].status === DriverStatus.ACTIF
                    ? DriverStatus.DESACTIVE
                    : DriverStatus.ACTIF,
        };

        return drivers[index];
    },

    async activate(id: string): Promise<Driver> {
        await delay(350);
        const index = drivers.findIndex((d) => d.id === id);
        if (index === -1) throw new Error(`Driver ${id} not found`);
        drivers[index] = { ...drivers[index], status: DriverStatus.ACTIF };
        return drivers[index];
    },

    async deactivate(id: string): Promise<Driver> {
        await delay(350);
        const index = drivers.findIndex((d) => d.id === id);
        if (index === -1) throw new Error(`Driver ${id} not found`);
        // If driver has an active course, we'd block here. For mock purposes, just deactivate.
        drivers[index] = {
            ...drivers[index],
            status: DriverStatus.DESACTIVE,
            activeCourseId: null,
        };
        return drivers[index];
    },
};
