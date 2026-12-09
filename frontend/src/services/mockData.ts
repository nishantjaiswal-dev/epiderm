// Epiderm — Offline Mock Data & API (populated from Supabase history samples)
import type {
  User,
  ScanResult,
  ScanRecord,
  PaginatedHistory,
  HistoryStats,
  DiseaseInfo,
} from '@/types'

const MOCK_MODE_KEY = 'epiderm-mock-mode'

export function isMockMode(): boolean {
  if (import.meta.env.VITE_MOCK_MODE === 'true') return true
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem(MOCK_MODE_KEY) === 'true'
  }
  return false
}

export function setMockMode(enabled: boolean): void {
  if (typeof window !== 'undefined') {
    if (enabled) window.localStorage.setItem(MOCK_MODE_KEY, 'true')
    else window.localStorage.removeItem(MOCK_MODE_KEY)
  }
}

export const MOCK_USER: User = {
  id: 'mock-user-001',
  email: 'demo@epiderm.app',
  username: 'demo_clinician',
  full_name: 'Demo User (Offline Mode)',
  age: 34,
  gender: 'prefer_not_to_say',
  country: 'India',
  timezone: 'Asia/Kolkata',
  language: 'en',
  theme: 'light',
  is_verified: true,
  is_active: true,
  created_at: '2026-07-01T09:00:00.000Z',
  last_login_at: new Date().toISOString(),
}

const DISEASE_INFO_MAP: Record<string, DiseaseInfo> = {
  'Benign Keratosis': {
    full_name: 'Benign Keratosis-like Lesions (BKL)',
    description:
      'Non-cancerous skin growths including seborrheic keratoses, solar lentigines, and lichen-planus-like keratoses. Typically appear as well-demarcated, slightly raised or pigmented plaques.',
    symptoms: [
      'Waxy, scaly, or slightly elevated brown/tan lesion',
      'Well-defined borders ("stuck-on" appearance)',
      'Slowly changes or remains stable over years',
    ],
    risk_factors: [
      'Cumulative sun exposure',
      'Advancing age',
      'Fair skin phototype',
    ],
    when_to_consult:
      'Consult a dermatologist if the lesion bleeds, grows rapidly, or develops irregular pigmentation.',
    prevention: [
      'Apply broad-spectrum SPF 30+ sunscreen daily',
      'Perform periodic full-body skin self-checks',
    ],
    references: ['ISIC Archive', 'DermNet NZ — Seborrheic Keratosis'],
    risk_color: '#f59e0b',
    urgency: 'Routine check if changing',
  },
  Melanoma: {
    full_name: 'Melanoma (MEL)',
    description:
      'A serious form of skin cancer arising from melanocytes. Early detection via ABCDE criteria (Asymmetry, Border, Color, Diameter, Evolving) is critical for successful treatment.',
    symptoms: [
      'Asymmetrical shape with irregular or notched borders',
      'Multiple colors (brown, black, tan, red, or white)',
      'Diameter > 6 mm or noticeable evolution in size/shape',
    ],
    risk_factors: [
      'Intense intermittent UV exposure and sunburns',
      'Multiple atypical nevi',
      'Personal or family history of melanoma',
    ],
    when_to_consult:
      'Schedule an urgent dermatology evaluation for dermoscopy and possible excisional biopsy.',
    prevention: [
      'Avoid peak UV hours and tanning beds',
      'Wear UPF clothing and broad-spectrum SPF 50+ sunscreen',
    ],
    references: ['ISIC Archive', 'AAD Melanoma Guidelines'],
    risk_color: '#ef4444',
    urgency: 'Prompt dermatology evaluation recommended',
  },
}

export interface MockSamplePreset {
  id: string
  label: string
  filename: string
  predicted_class: string
  confidence: number
  risk_level: 'low' | 'medium' | 'high'
  original_url: string
  result: ScanResult
}

export const MOCK_PRESETS: MockSamplePreset[] = [
  {
    id: 'cf89dbf9-1551-49a8-b42e-707c3dfa21d8',
    label: 'demoimg 1',
    filename: 'download.jpg',
    predicted_class: 'Benign Keratosis',
    confidence: 0.726249,
    risk_level: 'medium',
    original_url: '/mock-scans/cf89dbf9_original.jpg',
    result: {
      scan_id: 'cf89dbf9-1551-49a8-b42e-707c3dfa21d8',
      status: 'completed',
      disclaimer:
        'Educational use only (Offline Mock Mode). This is not a medical diagnosis. Consult a qualified dermatologist.',
      image: {
        filename: 'download.jpg',
        original_url: '/mock-scans/cf89dbf9_original.jpg',
        gradcam_heatmap_url: '/mock-scans/cf89dbf9_heatmap.png',
        gradcam_overlay_url: '/mock-scans/cf89dbf9_overlay.png',
        gradcam_figure_url: '/mock-scans/cf89dbf9_figure.png',
      },
      prediction: {
        predicted_class: 'Benign Keratosis',
        confidence: 0.726249,
        confidence_percentage: 72.62,
        risk_level: 'medium',
        probabilities: {
          'Benign Keratosis': 0.726249,
          Dermatofibroma: 0.097335,
          'Vascular Lesion': 0.085761,
          'Squamous Cell Carcinoma': 0.048366,
          'Actinic Keratosis': 0.025855,
          Melanoma: 0.0085,
          Nevus: 0.0052,
          'Basal Cell Carcinoma': 0.002734,
        },
        top_predictions: [
          { class: 'Benign Keratosis', percentage: 72.62, probability: 0.726249 },
          { class: 'Dermatofibroma', percentage: 9.73, probability: 0.097335 },
          { class: 'Vascular Lesion', percentage: 8.58, probability: 0.085761 },
          { class: 'Squamous Cell Carcinoma', percentage: 4.84, probability: 0.048366 },
          { class: 'Actinic Keratosis', percentage: 2.59, probability: 0.025855 },
        ],
        model_version: '1.0.0-mock',
        inference_time_ms: 142,
      },
      disease_info: DISEASE_INFO_MAP['Benign Keratosis'],
      created_at: '2026-08-20T08:19:53.021336+00:00',
    },
  },
  {
    id: 'a5f2fb64-81a2-40d8-8bbe-8b312c8a300a',
    label: 'demoimg2',
    filename: 'ISIC_0014233_downsampled.jpg',
    predicted_class: 'Melanoma',
    confidence: 0.531356,
    risk_level: 'high',
    original_url: '/mock-scans/a5f2fb64_original.jpg',
    result: {
      scan_id: 'a5f2fb64-81a2-40d8-8bbe-8b312c8a300a',
      status: 'completed',
      disclaimer:
        'Educational use only (Offline Mock Mode). This is not a medical diagnosis. Consult a qualified dermatologist.',
      image: {
        filename: 'ISIC_0014233_downsampled.jpg',
        original_url: '/mock-scans/a5f2fb64_original.jpg',
        gradcam_heatmap_url: '/mock-scans/a5f2fb64_heatmap.png',
        gradcam_overlay_url: '/mock-scans/a5f2fb64_overlay.png',
        gradcam_figure_url: '/mock-scans/a5f2fb64_figure.png',
      },
      prediction: {
        predicted_class: 'Melanoma',
        confidence: 0.531356,
        confidence_percentage: 53.14,
        risk_level: 'high',
        probabilities: {
          Melanoma: 0.531356,
          Dermatofibroma: 0.173139,
          'Vascular Lesion': 0.16101,
          'Squamous Cell Carcinoma': 0.065722,
          'Actinic Keratosis': 0.038282,
          'Benign Keratosis': 0.015,
          Nevus: 0.010491,
          'Basal Cell Carcinoma': 0.005,
        },
        top_predictions: [
          { class: 'Melanoma', percentage: 53.14, probability: 0.531356 },
          { class: 'Dermatofibroma', percentage: 17.31, probability: 0.173139 },
          { class: 'Vascular Lesion', percentage: 16.1, probability: 0.16101 },
          { class: 'Squamous Cell Carcinoma', percentage: 6.57, probability: 0.065722 },
          { class: 'Actinic Keratosis', percentage: 3.83, probability: 0.038282 },
        ],
        model_version: '1.0.0-mock',
        inference_time_ms: 158,
      },
      disease_info: DISEASE_INFO_MAP['Melanoma'],
      created_at: '2026-08-05T07:56:06.674885+00:00',
    },
  },
]

// Mutable in-memory store seeded with Supabase history records
const scanStore = new Map<string, ScanResult>(
  MOCK_PRESETS.map((p) => [p.id, p.result])
)
const notesStore = new Map<string, string>([
  ['cf89dbf9-1551-49a8-b42e-707c3dfa21d8', 'Seeded from Supabase scan_records (Benign Keratosis).'],
  ['a5f2fb64-81a2-40d8-8bbe-8b312c8a300a', 'Seeded from Supabase scan_records (ISIC_0014233).'],
])

let mockProfile: User = { ...MOCK_USER }

function toScanRecord(scan: ScanResult): ScanRecord {
  return {
    id: scan.scan_id,
    original_filename: scan.image.filename,
    predicted_class: scan.prediction.predicted_class,
    confidence: scan.prediction.confidence,
    risk_level: scan.prediction.risk_level,
    top_predictions: scan.prediction.top_predictions,
    gradcam_overlay_path: scan.image.gradcam_overlay_url,
    notes: notesStore.get(scan.scan_id) || '',
    status: scan.status,
    created_at: scan.created_at,
  }
}

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))

export const mockPredictionsApi = {
  analyze: async (file: File) => {
    await delay(500)
    // Match preset if filename matches, otherwise use first preset template with uploaded preview
    const matched =
      MOCK_PRESETS.find((p) => p.filename.toLowerCase() === file.name.toLowerCase()) ||
      MOCK_PRESETS[0]

    const newId = `mock-${Date.now()}`
    const objectUrl = URL.createObjectURL(file)
    const created: ScanResult = {
      ...matched.result,
      scan_id: newId,
      image: {
        ...matched.result.image,
        filename: file.name,
        original_url: objectUrl,
      },
      created_at: new Date().toISOString(),
    }
    scanStore.set(newId, created)
    return { data: created }
  },

  getScan: async (scanId: string) => {
    await delay(150)
    const found = scanStore.get(scanId)
    if (!found) {
      throw { response: { status: 404, data: { detail: 'Mock scan not found' } } }
    }
    return { data: found }
  },
}

export const mockHistoryApi = {
  list: async (params?: { page?: number; page_size?: number; search?: string; risk_level?: string }) => {
    await delay(150)
    let items = Array.from(scanStore.values())
      .map(toScanRecord)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    if (params?.risk_level) {
      items = items.filter((i) => i.risk_level === params.risk_level)
    }
    if (params?.search) {
      const q = params.search.toLowerCase()
      items = items.filter(
        (i) =>
          i.predicted_class?.toLowerCase().includes(q) ||
          i.original_filename.toLowerCase().includes(q)
      )
    }

    const page = params?.page || 1
    const pageSize = params?.page_size || 10
    const total = items.length
    const start = (page - 1) * pageSize
    const paged: PaginatedHistory = {
      items: items.slice(start, start + pageSize),
      total,
      page,
      page_size: pageSize,
      total_pages: Math.max(1, Math.ceil(total / pageSize)),
    }
    return { data: paged }
  },

  getStats: async () => {
    await delay(100)
    const all = Array.from(scanStore.values())
    const counts: Record<string, number> = {}
    for (const s of all) {
      const cls = s.prediction.predicted_class
      counts[cls] = (counts[cls] || 0) + 1
    }
    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0]
    const stats: HistoryStats = {
      total_scans: all.length,
      high_risk: all.filter((s) => s.prediction.risk_level === 'high').length,
      medium_risk: all.filter((s) => s.prediction.risk_level === 'medium').length,
      low_risk: all.filter((s) => s.prediction.risk_level === 'low').length,
      most_common_class: mostCommon,
    }
    return { data: stats }
  },

  getItem: async (scanId: string) => {
    const found = scanStore.get(scanId)
    if (!found) throw { response: { status: 404 } }
    return { data: toScanRecord(found) }
  },

  updateNotes: async (scanId: string, notes: string) => {
    notesStore.set(scanId, notes)
    return { data: { ok: true, notes } }
  },

  deleteItem: async (scanId: string) => {
    scanStore.delete(scanId)
    notesStore.delete(scanId)
    return { data: { ok: true } }
  },

  deleteAll: async () => {
    scanStore.clear()
    notesStore.clear()
    return { data: { ok: true } }
  },
}

export const mockReportsApi = {
  generate: async (scanId: string) => {
    await delay(200)
    const scan = scanStore.get(scanId)
    return {
      data: {
        report_url: scan?.image.gradcam_figure_url || scan?.image.original_url || '',
      },
    }
  },
  get: async (scanId: string) => mockReportsApi.generate(scanId),
}

export const mockProfileApi = {
  get: async () => ({ data: mockProfile }),
  update: async (data: Record<string, unknown>) => {
    mockProfile = { ...mockProfile, ...data }
    return { data: mockProfile }
  },
  delete: async () => ({ data: { ok: true } }),
}

export const mockSettingsApi = {
  get: async () => ({
    data: {
      language: mockProfile.language,
      theme: mockProfile.theme,
      notification_prefs: mockProfile.notification_prefs || { email_alerts: true },
    },
  }),
  update: async (data: Record<string, unknown>) => {
    mockProfile = { ...mockProfile, ...data }
    return { data: mockProfile }
  },
}

export const mockHealthApi = {
  check: async () => ({
    data: {
      status: 'operational',
      version: 'v1-mock',
      model_loaded: true,
      model_version: '1.0.0-mock',
      environment: 'mock',
    },
  }),
  modelInfo: async () => ({
    data: {
      model_version: '1.0.0-mock',
      is_loaded: true,
      device: 'browser-mock',
    },
  }),
}
