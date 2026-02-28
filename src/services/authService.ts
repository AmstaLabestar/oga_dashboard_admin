import { apiRequest, refreshRequest } from './apiClient';
import { AppError } from '../utils/errors';

export type UserRole = 'admin';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

interface RefreshResult {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

const MOCK_ADMIN_EMAIL = 'oga@gmail.com';
const MOCK_ADMIN_PASSWORD = 'oga123';
const USE_MOCK_API = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const buildMockSession = (): AuthSession => ({
  user: {
    id: 'admin-1',
    email: MOCK_ADMIN_EMAIL,
    fullName: 'OGA Admin',
    role: 'admin',
  },
  accessToken: `mock_access_${Date.now()}`,
  refreshToken: `mock_refresh_${Date.now()}`,
  expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
});

export const authService = {
  async login(email: string, password: string): Promise<AuthSession> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new AppError('VALIDATION', 'Email et mot de passe obligatoires.', 422);
    }

    if (USE_MOCK_API) {
      await wait(700);
      if (normalizedEmail !== MOCK_ADMIN_EMAIL || password !== MOCK_ADMIN_PASSWORD) {
        throw new AppError('UNAUTHORIZED', 'Email ou mot de passe incorrect.', 401);
      }
      return buildMockSession();
    }

    return apiRequest<AuthSession>({
      url: '/admin/login',
      method: 'POST',
      data: { email: normalizedEmail, password },
    });
  },

  async refresh(refreshToken: string): Promise<RefreshResult> {
    if (!refreshToken) throw new AppError('UNAUTHORIZED', 'Refresh token absent.', 401);

    if (USE_MOCK_API) {
      await wait(350);
      return {
        accessToken: `mock_access_${Date.now()}`,
        refreshToken: `mock_refresh_${Date.now()}`,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      };
    }

    return refreshRequest<RefreshResult>({
      url: '/admin/refresh',
      method: 'POST',
      data: { refreshToken },
    });
  },

  async getProtected(): Promise<{ role: UserRole }> {
    if (USE_MOCK_API) {
      await wait(250);
      return { role: 'admin' };
    }

    return apiRequest<{ role: UserRole }>(
      {
        url: '/protected',
        method: 'GET',
      },
      { offlineCacheKey: 'protected-role' }
    );
  },
};
