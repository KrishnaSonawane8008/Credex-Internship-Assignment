import { createApiClient } from './apiClient';

export interface AuthUser {
  id: string;
  joned_at: string;
  username: string;
  email: string;
  company_name: string | null;
  role: string | null;
  monthly_spend: number | null;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
  company_name?: string | null;
  role?: string | null;
  monthly_spend?: number | null;
}

export interface LoginPayload {
  email?: string;
  username?: string;
  password: string;
}


const authFailureListeners = new Set<() => void>();


const apiFetch = createApiClient(import.meta.env.VITE_API_URL);

export const authService = {
  async signup(payload: SignupPayload): Promise<AuthResponse> {
    const res = await apiFetch<AuthResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
      requiresAuth: false,
    });
    return res;
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      requiresAuth: false,
    });
    return res;
  },

  logout(): void {
  },


  onAuthFailure(listener: () => void): () => void {
    authFailureListeners.add(listener);
    return () => {
      authFailureListeners.delete(listener);
    };
  },
};
