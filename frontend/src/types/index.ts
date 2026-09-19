// Epiderm — TypeScript Type Definitions

export interface User {
  id: string
  email: string
  username: string
  full_name?: string
  age?: number
  gender?: string
  country?: string
  timezone?: string
  language: string
  theme: string
  is_verified: boolean
  is_active: boolean
  avatar_url?: string
  notification_prefs?: Record<string, boolean>
  created_at: string
  last_login_at?: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface TopPrediction {
  class: string
  probability: number
  percentage: number
}

export interface PredictionResult {
  predicted_class: string
  confidence: number
  confidence_percentage: number
  risk_level: 'low' | 'medium' | 'high'
  probabilities: Record<string, number>
  top_predictions: TopPrediction[]
  model_version: string
  inference_time_ms: number
}

export interface DiseaseInfo {
  full_name: string
  description: string
  symptoms: string[]
  risk_factors: string[]
  when_to_consult: string
  prevention: string[]
  references: string[]
  risk_color: string
  urgency: string
}

export interface ScanResult {
  scan_id: string
  status: string
  disclaimer: string
  image: {
    filename: string
    original_url: string
    gradcam_heatmap_url?: string
    gradcam_overlay_url?: string
    gradcam_figure_url?: string  // annotated 3-panel figure (original + heatmap + overlay)
  }
  prediction: PredictionResult
  disease_info: DiseaseInfo
  created_at: string
}

export interface ScanRecord {
  id: string
  original_filename: string
  predicted_class?: string
  confidence?: number
  risk_level?: 'low' | 'medium' | 'high'
  top_predictions?: TopPrediction[]
  gradcam_overlay_path?: string
  notes?: string
  status: string
  created_at: string
  report_path?: string
}

export interface PaginatedHistory {
  items: ScanRecord[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface HistoryStats {
  total_scans: number
  high_risk: number
  medium_risk: number
  low_risk: number
  most_common_class?: string
}

export type RiskLevel = 'low' | 'medium' | 'high'
export type Theme = 'light' | 'dark'
