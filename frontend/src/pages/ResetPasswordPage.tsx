// Epiderm — Reset Password Page (Supabase)
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Lock, CheckCircle, AlertCircle } from 'lucide-react'
import { supabase } from '@/services/supabase'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm<{ new_password: string; confirm: string }>()
  const pw = watch('new_password')

  const onSubmit = async ({ new_password }: { new_password: string; confirm: string }) => {
    setLoading(true)
    setError('')
    try {
      const { error: err } = await supabase.auth.updateUser({ password: new_password })
      if (err) throw err
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2500)
    } catch (err: any) {
      setError(err?.message || 'Failed to reset password. Please request a new reset link.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-purple-900/20" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
        <div className="card p-8 shadow-xl">
          {success ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-7 h-7 text-green-500" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Password reset!</h2>
              <p className="text-slate-500 dark:text-slate-400">Redirecting to sign in...</p>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4">
                  <Lock className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Set new password</h1>
              </div>
              {error && (
                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-4 text-sm text-red-700 dark:text-red-400">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                </div>
              )}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="label">New password</label>
                  <input type="password" className={`input ${errors.new_password ? 'border-red-400' : ''}`} placeholder="Min 8 characters"
                    {...register('new_password', { required: 'Password required', minLength: { value: 8, message: 'Min 8 characters' } })} />
                  {errors.new_password && <p className="text-xs text-red-500 mt-1">{errors.new_password.message}</p>}
                </div>
                <div>
                  <label className="label">Confirm password</label>
                  <input type="password" className={`input ${errors.confirm ? 'border-red-400' : ''}`} placeholder="••••••••"
                    {...register('confirm', { required: 'Please confirm', validate: v => v === pw || 'Passwords do not match' })} />
                  {errors.confirm && <p className="text-xs text-red-500 mt-1">{errors.confirm.message}</p>}
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
              <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-4">
                <Link to="/login" className="text-primary-600 dark:text-primary-400 hover:underline">Back to sign in</Link>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
