// ============================================================
// ENUMS
// ============================================================

export enum CourseStatus {
    DISPONIBLE = 'disponible',
    EN_ATTENTE = 'en_attente',
    EN_COURS = 'en_cours',
    TERMINEE = 'terminee',
    REFUSEE = 'refusee',
}

export enum DeliveryType {
    COLIS = 'colis',
    NOURRITURE = 'nourriture',
    DOCUMENTS = 'documents',
    PRESSING = 'pressing',
}

export enum DriverStatus {
    ACTIF = 'actif',
    DESACTIVE = 'desactive',
}

export enum VehicleType {
    MOTO = 'moto',
    VOITURE = 'voiture',
    VELO = 'velo',
    SCOOTER = 'scooter',
}

// ============================================================
// DRIVER
// ============================================================

export interface Driver {
    id: string;
    name: string;
    phone: string;
    email: string;
    avatar?: string;
    status: DriverStatus;
    vehicleType: VehicleType;
    rating: number; // 1-5
    totalCourses: number;
    activeCourseId: string | null;
    walletBalance: number;
    joinedAt: string; // ISO date
    zone: string;
}

// ============================================================
// COURSE
// ============================================================

export interface CourseAddress {
    street: string;
    quartier: string;
    city: string;
    lat?: number;
    lng?: number;
}

export interface Course {
    id: string;
    driverId: string | null;
    driverName?: string;
    type: DeliveryType;
    status: CourseStatus;
    pickupAddress: CourseAddress;
    dropoffAddress: CourseAddress;
    price: number;
    commission: number; // 10% of price
    distance: number; // km
    estimatedDuration: number; // minutes
    createdAt: string;
    acceptedAt?: string;
    startedAt?: string;
    completedAt?: string;
    refusedAt?: string;
    quartier: string;
    note?: string;
    pressingCode?: string; // 6 digits, only for pressing type
}

// ============================================================
// PRESSING
// ============================================================

export interface PressingTicket {
    id: string;
    courseId: string;
    driverId: string;
    driverName: string;
    code: string; // 6 digits
    status: 'en_attente' | 'valide' | 'invalide';
    createdAt: string;
    validatedAt?: string;
    validatedByClient: boolean;
    pressingName: string;
    itemsDescription: string;
}

// ============================================================
// TICKET
// ============================================================

export type TicketStatus = 'pending' | 'validated' | 'invalid';

export interface Ticket {
    id: string;
    courseId: string;
    driverId: string;
    driverName: string;
    type: DeliveryType;
    status: TicketStatus;
    amount: number;
    commission: number;
    createdAt: string;
    resolvedAt?: string;
    description: string;
}

// ============================================================
// WALLET
// ============================================================

export type TransactionType = 'credit' | 'debit';

export interface WalletTransaction {
    id: string;
    driverId: string;
    type: TransactionType;
    amount: number;
    description: string;
    createdAt: string;
}

// ============================================================
// KPI
// ============================================================

export interface DashboardKPIs {
    totalCoursesDisponible: number;
    totalCoursesEnAttente: number;
    totalCoursesEnCours: number;
    totalCoursesTerminees: number;
    acceptanceRate: number; // percentage
    avgStartTime: number; // minutes
    revenueToday: number;
    commissionToday: number;
}

export interface PressingKPIs {
    validationRate: number; // percentage
    ticketsSoldToday: number;
    ticketsEnCours: number;
    invalidCodes: number;
    avgValidationTime: number; // minutes
}

export interface TicketKPIs {
    pendingCount: number;
    validatedToday: number;
    invalidCount: number;
    totalRevenueToday: number;
}

// ============================================================
// FILTER OPTIONS
// ============================================================

export interface CourseFilterOptions {
    status?: CourseStatus;
    type?: DeliveryType;
    quartier?: string;
    dateFrom?: string;
    dateTo?: string;
}

export interface DriverFilterOptions {
    status?: DriverStatus;
    vehicleType?: VehicleType;
    search?: string;
}
