import { Ticket, TicketStatus } from '../types';
import { mockTickets } from '../data/mockData';

let tickets: Ticket[] = [...mockTickets];
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const ticketsService = {
    async getAll(): Promise<Ticket[]> {
        await delay(300);
        return [...tickets];
    },

    async getByStatus(status: TicketStatus): Promise<Ticket[]> {
        await delay(250);
        return tickets.filter((t) => t.status === status);
    },

    async getKPIs() {
        await delay(300);
        const todayBase = new Date().toISOString().split('T')[0];

        const pendingCount = tickets.filter((t) => t.status === 'pending').length;
        const validatedToday = tickets.filter(
            (t) => t.status === 'validated' && t.resolvedAt?.startsWith(todayBase)
        ).length;
        const invalidCount = tickets.filter((t) => t.status === 'invalid').length;
        const totalRevenueToday = tickets
            .filter((t) => t.status === 'validated' && t.resolvedAt?.startsWith(todayBase))
            .reduce((sum, t) => sum + t.amount, 0);

        return { pendingCount, validatedToday, invalidCount, totalRevenueToday };
    },
};
