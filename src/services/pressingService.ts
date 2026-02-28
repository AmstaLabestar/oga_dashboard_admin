import { PressingTicket } from '../types';
import { mockPressingTickets } from '../data/mockData';

let tickets: PressingTicket[] = [...mockPressingTickets];
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const pressingService = {
    async getAll(): Promise<PressingTicket[]> {
        await delay(300);
        return [...tickets];
    },

    async getKPIs() {
        await delay(300);

        const todayBase = new Date().toISOString().split('T')[0];
        const todayTickets = tickets.filter((t) => t.createdAt.startsWith(todayBase));

        const total = todayTickets.length;
        const valide = todayTickets.filter((t) => t.status === 'valide').length;
        const invalide = todayTickets.filter((t) => t.status === 'invalide').length;
        const en_attente = todayTickets.filter((t) => t.status === 'en_attente').length;

        const validationRate = total === 0 ? 0 : Math.round((valide / total) * 100);

        // avg validation time in minutes
        const validationTimes = todayTickets
            .filter((t) => t.status === 'valide' && t.validatedAt)
            .map((t) => {
                const created = new Date(t.createdAt).getTime();
                const validated = new Date(t.validatedAt!).getTime();
                return (validated - created) / 60000;
            });

        const avgValidationTime =
            validationTimes.length === 0
                ? 0
                : Math.round(validationTimes.reduce((a, b) => a + b, 0) / validationTimes.length);

        return {
            validationRate,
            ticketsSoldToday: total,
            ticketsEnCours: en_attente,
            invalidCodes: invalide,
            avgValidationTime,
        };
    },
};
