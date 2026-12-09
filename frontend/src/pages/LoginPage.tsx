// Epiderm — Login Page (Supabase)
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Eye, EyeOff, LogIn, Shield, AlertCircle } from 'lucide-react'
import { supabase } from '@/services/supabase'
import { useAuthStore } from '@/store/authStore'
import { setMockMode, MOCK_USER } from '@/services/mockData'
import type { User } from '@/types'

interface LoginForm {
  email: string
  password: string
  remember_me: boolean
}

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    defaultValues: { remember_me: false },
  })

  const onSubmit = async (data: LoginForm) => {
    setServerError('')
    setIsLoading(true)
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (error) throw error
      if (!authData.user) throw new Error('Login failed')

      // Build user object from Supabase metadata
      const user: User = {
        id: authData.user.id,
        email: authData.user.email!,
        username: authData.user.user_metadata?.username || authData.user.email!.split('@')[0],
        full_name: authData.user.user_metadata?.full_name || '',
        language: 'en',
        theme: 'light',
        is_verified: !!authData.user.email_confirmed_at,
        is_active: true,
        created_at: authData.user.created_at,
      }

      // Try to get extra profile data
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single()
        if (profile) {
          Object.assign(user, {
            username: profile.username || user.username,
            full_name: profile.full_name || user.full_name,
            language: profile.language || 'en',
            theme: profile.theme || 'light',
            age: profile.age,
            gender: profile.gender,
            country: profile.country,
          })
        }
      } catch { /* profile table may not exist yet */ }

      login(user)
      navigate('/dashboard')
    } catch (err: any) {
      setServerError(err?.message || 'Incorrect email or password.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDemoLogin = () => {
    setMockMode(true)
    login(MOCK_USER)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-purple-900/20" />
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
        <div className="card p-8 shadow-xl">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Sign in to your Epiderm account</p>
          </div>

          {serverError && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-3 mb-5 text-sm text-red-700 dark:text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{serverError}
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <input id="email" type="email" autoComplete="email"
                className={`input ${errors.email ? 'border-red-400' : ''}`}
                placeholder="you@example.com"
                {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label htmlFor="password" className="label !mb-0">Password</label>
                <Link to="/forgot-password" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <input id="password" type={showPass ? 'text' : 'password'} autoComplete="current-password"
                  className={`input pr-10 ${errors.password ? 'border-red-400' : ''}`}
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required' })} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" {...register('remember_me')} />
              <span className="text-sm text-slate-600 dark:text-slate-400">Keep me signed in</span>
            </label>

            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 text-base">
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2"><LogIn className="w-4 h-4" />Sign in</span>
              )}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
            <p className="text-xs text-center text-slate-600 dark:text-slate-300 bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 rounded-lg px-3 py-2">
              This is a test environment with demo data available for testing
            </p>
            <button
              type="button"
              onClick={handleDemoLogin}
              className="btn-secondary w-full py-2.5 text-sm"
            >
              Try Offline Demo Mode (No Backend)
            </button>
          </div>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">Create account</Link>
          </p>
        </div>
        <p className="text-center text-xs text-slate-400 mt-4 px-4">Educational tool only — not a medical diagnostic platform.</p>
      </motion.div>
    </div>
  )
}
