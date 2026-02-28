import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { AuthUser, authService } from '../services/authService';
import { configureApiAuth } from '../services/apiClient';
import { AppError, toUserMessage } from '../utils/errors';
import { appToast } from '../utils/toast';

const ACCESS_TOKEN_KEY = 'auth.accessToken';
const REFRESH_TOKEN_KEY = 'auth.refreshToken';
const USER_KEY = 'auth.user';

type AuthStatus = 'booting' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'booting',
  user: null,
  accessToken: null,
  refreshToken: null,
  isLoading: false,
  error: null,

  bootstrap: async () => {
    const [accessToken, refreshToken, userRaw] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.getItemAsync(USER_KEY),
    ]);

    if (!accessToken || !refreshToken || !userRaw) {
      set({
        status: 'unauthenticated',
        user: null,
        accessToken: null,
        refreshToken: null,
      });
      return;
    }

    const user = JSON.parse(userRaw) as AuthUser;
    set({
      user,
      accessToken,
      refreshToken,
      status: 'booting',
    });

    try {
      const protectedData = await authService.getProtected();
      if (protectedData.role !== 'admin') {
        throw new AppError('FORBIDDEN', 'Votre role ne permet pas cet acces.', 403);
      }
      set({ status: 'authenticated' });
    } catch {
      await clearSession();
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });

    try {
      const session = await authService.login(email, password);
      if (session.user.role !== 'admin') {
        throw new AppError('FORBIDDEN', 'Compte non autorise pour cet espace.', 403);
      }

      await Promise.all([
        persistTokens(session.accessToken, session.refreshToken),
        SecureStore.setItemAsync(USER_KEY, JSON.stringify(session.user)),
      ]);

      set({
        status: 'authenticated',
        user: session.user,
        isLoading: false,
        error: null,
      });
      appToast.success('Connexion reussie');
    } catch (error) {
      const message = toUserMessage(error);
      set({
        status: 'unauthenticated',
        isLoading: false,
        error: message,
      });
      appToast.error(message);
    }
  },

  logout: async () => {
    await clearSession();
    appToast.info('Session fermee');
  },

  clearError: () => set({ error: null }),
}));

export const getAuthSnapshot = () => useAuthStore.getState();

export const persistTokens = async (accessToken: string, refreshToken: string) => {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
  ]);

  useAuthStore.setState({ accessToken, refreshToken });
};

export const clearSession = async () => {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
  ]);

  useAuthStore.setState({
    status: 'unauthenticated',
    user: null,
    accessToken: null,
    refreshToken: null,
    isLoading: false,
    error: null,
  });
};

const refreshWithStore = async (): Promise<string | null> => {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) return null;

  try {
    const refreshed = await authService.refresh(refreshToken);
    await persistTokens(refreshed.accessToken, refreshed.refreshToken);
    return refreshed.accessToken;
  } catch {
    await clearSession();
    return null;
  }
};

configureApiAuth({
  getAccessToken: () => useAuthStore.getState().accessToken,
  refreshToken: refreshWithStore,
  onUnauthorized: clearSession,
});
