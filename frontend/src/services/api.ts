// Epiderm — API Service (Supabase + Offline Mock edition)
import axios, { type AxiosInstance } from 'axios'
import { supabase } from './supabase'
import {
  isMockMode,
  mockPredictionsApi,
  mockHistoryApi,
  mockReportsApi,
  mockProfileApi,
  mockSettingsApi,
  mockHealthApi,
} from './mockData'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach Supabase JWT to every request automatically
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const { data: { session } } = await supabase.auth.refreshSession()
      if (session) {
        error.config.headers.Authorization = `Bearer ${session.access_token}`
        return api(error.config)
      }
    }
    return Promise.reject(error)
  }
)

// ── Predictions ───────────────────────────────────────────────────────────────
export const predictionsApi = {
  analyze: (file: File) => {
    if (isMockMode()) return mockPredictionsApi.analyze(file)
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/predictions/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    })
  },
  getScan: (scanId: string) =>
    isMockMode() ? mockPredictionsApi.getScan(scanId) : api.get(`/predictions/${scanId}`),
}

// ── History ───────────────────────────────────────────────────────────────────
export const historyApi = {
  list: (params?: { page?: number; page_size?: number; search?: string; risk_level?: string }) =>
    isMockMode() ? mockHistoryApi.list(params) : api.get('/history', { params }),
  getStats: () => (isMockMode() ? mockHistoryApi.getStats() : api.get('/history/stats')),
  getItem: (scanId: string) =>
    isMockMode() ? mockHistoryApi.getItem(scanId) : api.get(`/history/${scanId}`),
  updateNotes: (scanId: string, notes: string) =>
    isMockMode() ? mockHistoryApi.updateNotes(scanId, notes) : api.patch(`/history/${scanId}/notes`, { notes }),
  deleteItem: (scanId: string) =>
    isMockMode() ? mockHistoryApi.deleteItem(scanId) : api.delete(`/history/${scanId}`),
  deleteAll: () => (isMockMode() ? mockHistoryApi.deleteAll() : api.delete('/history')),
}

// ── Reports ───────────────────────────────────────────────────────────────────
export const reportsApi = {
  generate: (scanId: string) =>
    isMockMode() ? mockReportsApi.generate(scanId) : api.post(`/reports/${scanId}/generate`),
  get: (scanId: string) =>
    isMockMode() ? mockReportsApi.get(scanId) : api.get(`/reports/${scanId}`),
}

// ── Profile ───────────────────────────────────────────────────────────────────
export const profileApi = {
  get: () => (isMockMode() ? mockProfileApi.get() : api.get('/profile')),
  update: (data: Record<string, unknown>) =>
    isMockMode() ? mockProfileApi.update(data) : api.patch('/profile', data),
  delete: () => (isMockMode() ? mockProfileApi.delete() : api.delete('/profile')),
}

// ── Settings ──────────────────────────────────────────────────────────────────
export const settingsApi = {
  get: () => (isMockMode() ? mockSettingsApi.get() : api.get('/settings')),
  update: (data: Record<string, unknown>) =>
    isMockMode() ? mockSettingsApi.update(data) : api.patch('/settings', data),
}

// ── Health ────────────────────────────────────────────────────────────────────
export const healthApi = {
  check: () => (isMockMode() ? mockHealthApi.check() : api.get('/health')),
  modelInfo: () => (isMockMode() ? mockHealthApi.modelInfo() : api.get('/model-info')),
}

export default api
