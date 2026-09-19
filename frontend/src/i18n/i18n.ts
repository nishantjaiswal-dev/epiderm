// Epiderm — i18n Configuration
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

const resources = {
  en: {
    translation: {
      // Common
      app_name: 'Epiderm',
      tagline: 'AI Skin Health Assistant',
      disclaimer: 'Educational AI tool only — not a medical diagnostic tool.',
      loading: 'Loading...',
      error: 'Something went wrong',
      retry: 'Try again',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      download: 'Download',
      close: 'Close',
      confirm: 'Confirm',
      back: 'Back',
      next: 'Next',
      submit: 'Submit',

      // Navigation
      nav_home: 'Home',
      nav_dashboard: 'Dashboard',
      nav_scan: 'New Scan',
      nav_history: 'History',
      nav_reports: 'Reports',
      nav_profile: 'Profile',
      nav_settings: 'Settings',
      nav_logout: 'Sign out',

      // Auth
      login: 'Sign in',
      signup: 'Create account',
      email: 'Email address',
      password: 'Password',
      confirm_password: 'Confirm password',
      username: 'Username',
      full_name: 'Full name',
      remember_me: 'Keep me signed in',
      forgot_password: 'Forgot password?',
      reset_password: 'Reset password',
      no_account: "Don't have an account?",
      have_account: 'Already have an account?',
      verify_email: 'Verify your email',
      resend_verification: 'Resend verification email',

      // Dashboard
      dashboard_welcome: 'Welcome back, {{name}}',
      quick_scan: 'New Scan',
      recent_scans: 'Recent Scans',
      total_scans: 'Total Scans',
      high_risk: 'High Risk',
      medium_risk: 'Medium Risk',
      low_risk: 'Low Risk',
      no_scans_yet: 'No scans yet',
      start_first_scan: 'Upload your first image to get started',

      // Scan
      upload_image: 'Upload Image',
      drag_drop: 'Drag & drop an image here, or click to browse',
      supported_formats: 'JPEG, PNG, WEBP up to {{size}}MB',
      analyzing: 'Analyzing your image...',
      analysis_complete: 'Analysis Complete',
      scan_disclaimer: 'This AI analysis is for educational purposes only.',
      predicted_condition: 'Predicted Condition',
      confidence: 'Confidence',
      risk_level: 'Risk Level',
      view_gradcam: 'View AI Heatmap',
      download_report: 'Download Report',
      scan_again: 'Scan Another Image',

      // Risk levels
      risk_low: 'Low Risk',
      risk_medium: 'Medium Risk',
      risk_high: 'High Risk',

      // History
      history_title: 'Scan History',
      search_history: 'Search scans...',
      filter_by_risk: 'Filter by risk',
      all_risk_levels: 'All risk levels',
      no_history: 'No scans in your history',
      delete_scan: 'Delete scan',
      delete_all: 'Delete all history',
      export_history: 'Export history',
      scan_date: 'Scan date',
      add_notes: 'Add notes',

      // Profile
      profile_title: 'Your Profile',
      age: 'Age',
      gender: 'Gender',
      country: 'Country',
      timezone: 'Timezone',
      language: 'Language',
      theme: 'Theme',
      update_profile: 'Update profile',
      delete_account: 'Delete account',

      // Settings
      settings_title: 'Settings',
      appearance: 'Appearance',
      dark_mode: 'Dark mode',
      light_mode: 'Light mode',
      notifications: 'Notifications',
      privacy: 'Privacy',
      accessibility: 'Accessibility',
      export_data: 'Export all data',

      // Disease info
      symptoms: 'Common Symptoms',
      risk_factors: 'Risk Factors',
      when_to_consult: 'When to See a Doctor',
      prevention: 'Prevention',
      learn_more: 'Learn more',

      // Errors
      error_upload_size: 'File is too large. Maximum size: {{size}}MB',
      error_upload_type: 'Invalid file type. Please upload JPEG, PNG, or WEBP.',
      error_model_unavailable: 'AI model is currently unavailable. Please try again later.',
      error_not_found: 'Page not found',
      error_unauthorized: 'Please sign in to continue',
    },
  },
  hi: {
    translation: {
      app_name: 'एपिडर्मा',
      tagline: 'AI त्वचा स्वास्थ्य सहायक',
      disclaimer: 'केवल शैक्षिक AI उपकरण — चिकित्सा निदान उपकरण नहीं।',
      login: 'साइन इन करें',
      signup: 'खाता बनाएं',
      loading: 'लोड हो रहा है...',
      nav_dashboard: 'डैशबोर्ड',
      nav_scan: 'नई स्कैन',
      nav_history: 'इतिहास',
      upload_image: 'छवि अपलोड करें',
      analyzing: 'आपकी छवि का विश्लेषण हो रहा है...',
      risk_level: 'जोखिम स्तर',
      risk_low: 'कम जोखिम',
      risk_medium: 'मध्यम जोखिम',
      risk_high: 'उच्च जोखिम',
    },
  },
  es: {
    translation: {
      app_name: 'Epiderm',
      tagline: 'Asistente de Salud de Piel con IA',
      disclaimer: 'Herramienta educativa de IA — no es una herramienta de diagnóstico médico.',
      login: 'Iniciar sesión',
      signup: 'Crear cuenta',
      loading: 'Cargando...',
      nav_dashboard: 'Panel',
      nav_scan: 'Nueva Exploración',
      upload_image: 'Cargar Imagen',
      analyzing: 'Analizando tu imagen...',
      risk_level: 'Nivel de Riesgo',
      risk_low: 'Riesgo Bajo',
      risk_medium: 'Riesgo Medio',
      risk_high: 'Riesgo Alto',
    },
  },
  fr: {
    translation: {
      app_name: 'Epiderm',
      tagline: "Assistant Santé Cutanée par IA",
      disclaimer: "Outil éducatif IA uniquement — pas un outil de diagnostic médical.",
      login: 'Se connecter',
      signup: 'Créer un compte',
      loading: 'Chargement...',
      nav_dashboard: 'Tableau de bord',
      nav_scan: 'Nouvelle Analyse',
      upload_image: 'Charger une Image',
      risk_level: 'Niveau de Risque',
      risk_low: 'Risque Faible',
      risk_medium: 'Risque Moyen',
      risk_high: 'Risque Élevé',
    },
  },
  de: {
    translation: {
      app_name: 'Epiderm',
      tagline: 'KI-Hautgesundheitsassistent',
      disclaimer: 'Nur Bildungs-KI-Tool — kein medizinisches Diagnoseinstrument.',
      login: 'Anmelden',
      signup: 'Konto erstellen',
      loading: 'Wird geladen...',
      risk_level: 'Risikoniveau',
      risk_low: 'Geringes Risiko',
      risk_medium: 'Mittleres Risiko',
      risk_high: 'Hohes Risiko',
    },
  },
  zh: {
    translation: {
      app_name: '皮肤检测',
      tagline: 'AI 皮肤健康助手',
      disclaimer: '仅供教育用途的AI工具 — 不是医疗诊断工具。',
      login: '登录',
      signup: '创建账户',
      loading: '加载中...',
      risk_level: '风险等级',
      risk_low: '低风险',
      risk_medium: '中等风险',
      risk_high: '高风险',
    },
  },
  ja: {
    translation: {
      app_name: 'エピダーマ',
      tagline: 'AI皮膚健康アシスタント',
      disclaimer: '教育用AIツールのみ — 医療診断ツールではありません。',
      login: 'サインイン',
      signup: 'アカウント作成',
      loading: '読み込み中...',
      risk_level: 'リスクレベル',
      risk_low: '低リスク',
      risk_medium: '中リスク',
      risk_high: '高リスク',
    },
  },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  })

export default i18n
