import { createApiClient } from './apiClient';
import type { CalculateResult } from '../ReportComponents/ReportView'; // or your shared types file

// Keep access_token in memory (or a small module state); avoid localStorage for long-lived tokens
let accessToken: string | null = null;

export const tokenStore = {
  getAccessToken: () => accessToken,
  setAccessToken: (token: string | null) => {
    accessToken = token;
  },
  onAuthFailure: () => {
    // Optional: clear user state / open email-save modal
  },
};

const apiFetch = createApiClient(import.meta.env.VITE_API_URL, tokenStore);

export interface CalculateApiResponse extends CalculateResult {
  id?: string;
}

export const reportsService = {
  calculate(payload: unknown): Promise<CalculateApiResponse> {
    return apiFetch<CalculateApiResponse>('/api/cost_optimizer/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
      requiresAuth: true, // anonymous-first calculation
    });
  },

  saveReport(payload: { email: string; reportId: string }) {
    return apiFetch<{ ok: boolean; shareUrl: string }>('/api/reports/save', {
      method: 'POST',
      body: JSON.stringify(payload),
      requiresAuth: true, // attaches Bearer token + refreshes on 401
    });
  },
};
