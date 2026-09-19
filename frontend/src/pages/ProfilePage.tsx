// Epiderm — Profile Page
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { User, Save, AlertTriangle, CheckCircle } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { profileApi } from '@/services/api'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi (हिंदी)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'zh', label: 'Chinese (中文)' },
  { code: 'ja', label: 'Japanese (日本語)' },
]

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit } = useForm({
    defaultValues: {
      full_name: user?.full_name || '',
      age: user?.age || '',
      gender: user?.gender || '',
      country: user?.country || '',
      timezone: user?.timezone || '',
      language: user?.language || 'en',
    },
  })

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError('')
    setSuccess(false)
    try {
      const res = await profileApi.update(data)
      updateUser(res.data)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to save profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <User className="w-6 h-6 text-primary-600" />
        Your Profile
      </h1>

      <div className="card p-6">
        {/* Avatar placeholder */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-slate-700">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white font-bold text-2xl">
            {(user?.full_name || user?.username || 'U')[0].toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{user?.full_name || user?.username}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <span className={`inline-flex items-center gap-1 text-xs mt-1 px-2 py-0.5 rounded-full ${user?.is_verified ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
              {user?.is_verified ? <><CheckCircle className="w-3 h-3" /> Verified</> : <><AlertTriangle className="w-3 h-3" /> Unverified</>}
            </span>
          </div>
        </div>

        {success && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3 mb-4 text-sm text-green-700 dark:text-green-400">
            <CheckCircle className="w-4 h-4" />
            Profile saved successfully!
          </motion.div>
        )}

        {error && (
          <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-4 text-sm text-red-700 dark:text-red-400">
            <AlertTriangle className="w-4 h-4" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" placeholder="Jane Smith" {...register('full_name')} />
            </div>
            <div>
              <label className="label">Age</label>
              <input className="input" type="number" min="1" max="120" placeholder="e.g. 32" {...register('age')} />
            </div>
            <div>
              <label className="label">Gender</label>
              <select className="input" {...register('gender')}>
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Country</label>
              <input className="input" placeholder="e.g. India" {...register('country')} />
            </div>
            <div>
              <label className="label">Timezone</label>
              <input className="input" placeholder="e.g. Asia/Kolkata" {...register('timezone')} />
            </div>
            <div>
              <label className="label">Preferred Language</label>
              <select className="input" {...register('language')}>
                {LANGUAGES.map(({ code, label }) => (
                  <option key={code} value={code}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary gap-2">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  )
}
