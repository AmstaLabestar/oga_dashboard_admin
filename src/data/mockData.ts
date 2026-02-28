import {
    Driver,
    DriverStatus,
    VehicleType,
    Course,
    CourseStatus,
    DeliveryType,
    PressingTicket,
    Ticket,
    WalletTransaction,
} from '../types';

// ============================================================
// HELPERS
// ============================================================
const randomBetween = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

const quartiers = [
    'Gounghin',
    'Karpala',
    'Goundrin',
    'Tampouy',
    'Somgandé',
    'Zogona',
    'Wayalghin',
    'Bissighin',
    'Kossodo',
    'Ouaga 2000',
];

const pressingNames = [
    'Pressing Faso Clean',
    'Blanchisserie Sankara',
    'Pressing Wend Panga',
    'Clean Express Ouaga',
    'Pressing An III',
];

// ============================================================
// MOCK DRIVERS
// ============================================================

export const mockDrivers: Driver[] = [
    {
        id: 'd1',
        name: 'Kaboré Jean',
        phone: '+226 70 12 34 56',
        email: 'jean.kabore@livreur.bf',
        status: DriverStatus.ACTIF,
        vehicleType: VehicleType.MOTO,
        rating: 4.8,
        totalCourses: 342,
        activeCourseId: 'c3',
        walletBalance: 45200,
        joinedAt: '2024-03-15',
        zone: 'Gounghin',
    },
    {
        id: 'd2',
        name: 'Sawadogo Seydou',
        phone: '+226 76 98 76 54',
        email: 'seydou.sawadogo@livreur.bf',
        status: DriverStatus.ACTIF,
        vehicleType: VehicleType.SCOOTER,
        rating: 4.5,
        totalCourses: 215,
        activeCourseId: null,
        walletBalance: 28500,
        joinedAt: '2024-05-22',
        zone: 'Karpala',
    },
    {
        id: 'd3',
        name: 'Traoré Fatou',
        phone: '+226 65 23 45 67',
        email: 'fatou.traore@livreur.bf',
        status: DriverStatus.ACTIF,
        vehicleType: VehicleType.VELO,
        rating: 4.9,
        totalCourses: 128,
        activeCourseId: null,
        walletBalance: 15600,
        joinedAt: '2024-07-10',
        zone: 'Bissighin',
    },
    {
        id: 'd4',
        name: 'Ouédraogo Lassané',
        phone: '+226 74 65 43 21',
        email: 'lassane.ouedraogo@livreur.bf',
        status: DriverStatus.DESACTIVE,
        vehicleType: VehicleType.MOTO,
        rating: 3.9,
        totalCourses: 87,
        activeCourseId: null,
        walletBalance: 9200,
        joinedAt: '2024-08-01',
        zone: 'Tampouy',
    },
    {
        id: 'd5',
        name: 'Diallo Mariama',
        phone: '+226 70 11 22 33',
        email: 'mariama.diallo@livreur.bf',
        status: DriverStatus.ACTIF,
        vehicleType: VehicleType.VOITURE,
        rating: 4.7,
        totalCourses: 512,
        activeCourseId: 'c7',
        walletBalance: 67800,
        joinedAt: '2023-12-01',
        zone: 'Goundrin',
    },
    {
        id: 'd6',
        name: 'Koné Adama',
        phone: '+226 78 44 55 66',
        email: 'adama.kone@livreur.bf',
        status: DriverStatus.ACTIF,
        vehicleType: VehicleType.MOTO,
        rating: 4.3,
        totalCourses: 178,
        activeCourseId: null,
        walletBalance: 22100,
        joinedAt: '2024-04-20',
        zone: 'Somgandé',
    },
    {
        id: 'd7',
        name: 'Zongo Pierre',
        phone: '+226 75 77 88 99',
        email: 'pierre.zongo@livreur.bf',
        status: DriverStatus.ACTIF,
        vehicleType: VehicleType.SCOOTER,
        rating: 4.1,
        totalCourses: 164,
        activeCourseId: null,
        walletBalance: 17400,
        joinedAt: '2024-09-15',
        zone: 'Zogona',
    },
    {
        id: 'd8',
        name: 'Sanogo Aminata',
        phone: '+226 72 55 66 77',
        email: 'aminata.sanogo@livreur.bf',
        status: DriverStatus.ACTIF,
        vehicleType: VehicleType.MOTO,
        rating: 4.6,
        totalCourses: 291,
        activeCourseId: null,
        walletBalance: 38900,
        joinedAt: '2024-02-28',
        zone: 'Ouaga 2000',
    },
];

// ============================================================
// MOCK COURSES
// ============================================================

const todayBase = new Date().toISOString().split('T')[0];

export const mockCourses: Course[] = [
    {
        id: 'c1',
        driverId: 'd1',
        driverName: 'Kaboré Jean',
        type: DeliveryType.COLIS,
        status: CourseStatus.TERMINEE,
        pickupAddress: { street: '12 Avenue Kwame Nkrumah', quartier: 'Gounghin', city: 'Ouagadougou' },
        dropoffAddress: { street: '45 Avenue Charles de Gaulle', quartier: 'Karpala', city: 'Ouagadougou' },
        price: 2500,
        commission: 250,
        distance: 6.2,
        estimatedDuration: 20,
        createdAt: `${todayBase}T07:15:00.000Z`,
        acceptedAt: `${todayBase}T07:17:00.000Z`,
        startedAt: `${todayBase}T07:23:00.000Z`,
        completedAt: `${todayBase}T07:45:00.000Z`,
        quartier: 'Gounghin',
    },
    {
        id: 'c2',
        driverId: 'd2',
        driverName: 'Sawadogo Seydou',
        type: DeliveryType.NOURRITURE,
        status: CourseStatus.TERMINEE,
        pickupAddress: { street: '8 Avenue Thomas Sankara', quartier: 'Karpala', city: 'Ouagadougou' },
        dropoffAddress: { street: '22 Avenue Bassawarga', quartier: 'Gounghin', city: 'Ouagadougou' },
        price: 1800,
        commission: 180,
        distance: 4.5,
        estimatedDuration: 15,
        createdAt: `${todayBase}T08:00:00.000Z`,
        acceptedAt: `${todayBase}T08:03:00.000Z`,
        startedAt: `${todayBase}T08:10:00.000Z`,
        completedAt: `${todayBase}T08:28:00.000Z`,
        quartier: 'Karpala',
    },
    {
        id: 'c3',
        driverId: 'd1',
        driverName: 'Kaboré Jean',
        type: DeliveryType.COLIS,
        status: CourseStatus.EN_COURS,
        pickupAddress: { street: '5 Rue 15.234', quartier: 'Tampouy', city: 'Ouagadougou' },
        dropoffAddress: { street: '30 Avenue de l’Indépendance', quartier: 'Zogona', city: 'Ouagadougou' },
        price: 3200,
        commission: 320,
        distance: 8.1,
        estimatedDuration: 25,
        createdAt: `${todayBase}T09:10:00.000Z`,
        acceptedAt: `${todayBase}T09:12:00.000Z`,
        startedAt: `${todayBase}T09:20:00.000Z`,
        quartier: 'Tampouy',
    },
];

// ============================================================
// MOCK PRESSING TICKETS
// ============================================================

export const mockPressingTickets: PressingTicket[] = [
    {
        id: 'pt1',
        courseId: 'c3',
        driverId: 'd1',
        driverName: 'Kaboré Jean',
        code: '482157',
        status: 'en_attente',
        createdAt: `${todayBase}T09:45:00.000Z`,
        validatedByClient: false,
        pressingName: 'Pressing Faso Clean',
        itemsDescription: '3 chemises, 2 pantalons, 1 veste',
    },
];

// ============================================================
// MOCK TICKETS
// ============================================================

export const mockTickets: Ticket[] = [
    {
        id: 'tk1',
        courseId: 'c1',
        driverId: 'd1',
        driverName: 'Kaboré Jean',
        type: DeliveryType.COLIS,
        status: 'validated',
        amount: 2500,
        commission: 250,
        createdAt: `${todayBase}T07:45:00.000Z`,
        resolvedAt: `${todayBase}T07:46:00.000Z`,
        description: 'Livraison colis Gounghin → Karpala',
    },
];

// ============================================================
// MOCK WALLET TRANSACTIONS
// ============================================================

export const mockTransactions: WalletTransaction[] = [
    {
        id: 'w1',
        driverId: 'd1',
        type: 'credit',
        amount: 2250,
        description: 'Course c1',
        createdAt: `${todayBase}T07:46:00.000Z`,
    },
];