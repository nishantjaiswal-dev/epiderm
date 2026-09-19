// Epiderm — Settings Page
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings, Sun, Moon, Bell, Shield, Trash2, CheckCircle } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { settingsApi, historyApi } from '@/services/api'

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore()
  const [saved, setSaved] = useState(false)
  const [confirmDeleteHistory, setConfirmDeleteHistory] = useState(false)

  const handleTheme = async (theme: 'light' | 'dark') => {
    updateUser({ theme })
    document.documentElement.classList.toggle('dark', theme === 'dark')
    await settingsApi.update({ theme })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleDeleteHistory = async () => {
    await historyApi.deleteAll()
    setConfirmDeleteHistory(false)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Settings className="w-6 h-6 text-primary-600" />
        Settings
      </h1>

      {saved && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3 text-sm text-green-700 dark:text-green-400">
          <CheckCircle className="w-4 h-4" /> Settings saved!
        </motion.div>
      )}

      {/* Appearance */}
      <div className="card p-6">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Sun className="w-5 h-5 text-amber-500" /> Appearance
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => handleTheme('light')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${user?.theme !== 'dark' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'}`}
          >
            <Sun className="w-4 h-4" /> Light Mode
          </button>
          <button
            onClick={() => handleTheme('dark')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${user?.theme === 'dark' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'}`}
          >
            <Moon className="w-4 h-4" /> Dark Mode
          </button>
        </div>
      </div>

      {/* Notifications placeholder */}
      <div className="card p-6 opacity-60">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary-500" /> Notifications
          <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 px-2 py-0.5 rounded-full">Coming soon</span>
        </h2>
        <p className="text-sm text-slate-400">Email notification preferences will be configurable once SMTP is set up.</p>
      </div>

      {/* Privacy & Data */}
      <div className="card p-6">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-green-500" /> Privacy & Data
        </h2>
        <div className="space-y-3">
          {!confirmDeleteHistory ? (
            <button
              onClick={() => setConfirmDeleteHistory(true)}
              className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 hover:underline"
            >
              <Trash2 className="w-4 h-4" /> Delete all scan history
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={handleDeleteHistory} className="btn-danger text-sm">Confirm Delete All</button>
              <button onClick={() => setConfirmDeleteHistory(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
