import { createApiClient } from './apiClient';
import type { CalculateResult, TaskType } from '../ReportComponents/ReportView';

const apiFetch = createApiClient(import.meta.env.VITE_API_URL);

export interface CalculateApiResponse extends CalculateResult {
  id?: string;
}

export interface SaveReportPayload {
  report: CalculateResult;
  taskType?: TaskType;
  isPublic?: boolean;
}

export interface SavedReportRecord {
  id: string;
  taskType: TaskType | string;
  report: CalculateResult;
  isPublic: boolean;
  createdAt: string;
}

export interface ReportSummary {
  id: string;
  task_type: TaskType | string;
  current_monthly_spend_usd: number | null;
  optimized_monthly_cost_usd: number;
  committed_monthly_cost_usd: number;
  is_public: boolean;
  created_at: string;
}

export interface DeleteReportResponse {
  deleted: boolean;
  id: string;
}

export const reportsService = {
  calculate(payload: unknown): Promise<CalculateApiResponse> {
    return apiFetch<CalculateApiResponse>('/api/cost_optimizer/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
      requiresAuth: false,
    });
  },

  saveReport(payload: SaveReportPayload): Promise<SavedReportRecord> {
    return apiFetch<SavedReportRecord>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
      requiresAuth: true,
    });
  },

  listReports(): Promise<{ reports: ReportSummary[] }> {
    return apiFetch<{ reports: ReportSummary[] }>('/api/reports', {
      method: 'GET',
      requiresAuth: true,
    });
  },

  getReport(id: string): Promise<SavedReportRecord> {
    return apiFetch<SavedReportRecord>(`/api/reports/${encodeURIComponent(id)}`, {
      method: 'GET',
      requiresAuth: true,
    });
  },

  deleteReport(id: string): Promise<DeleteReportResponse> {
    return apiFetch<DeleteReportResponse>(`/api/reports/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
  },
};
