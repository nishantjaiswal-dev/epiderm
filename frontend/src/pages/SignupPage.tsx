// Epiderm — Signup Page (Supabase)
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Eye, EyeOff, UserPlus, Shield, AlertCircle, CheckCircle } from 'lucide-react'
import { supabase } from '@/services/supabase'

interface SignupForm {
  full_name: string
  username: string
  email: string
  password: string
  confirm_password: string
  agree_terms: boolean
}

export default function SignupPage() {
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm<SignupForm>()
  const password = watch('password')

  const onSubmit = async (data: SignupForm) => {
    setServerError('')
    setIsLoading(true)
    try {
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            username: data.username,
            full_name: data.full_name,
          },
          // Skip email confirmation — user can sign in immediately
          emailRedirectTo: undefined,
        },
      })

      if (error) throw error

      // Upsert profile row
      if (authData.user) {
        await supabase.from('profiles').upsert({
          id: authData.user.id,
          email: data.email,
          username: data.username,
          full_name: data.full_name,
          language: 'en',
          theme: 'light',
        })
      }

      setSuccess(true)
    } catch (err: any) {
      setServerError(err?.message || 'Failed to create account. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-purple-900/20" />
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="relative card p-8 text-center max-w-md w-full shadow-xl">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Account Created!</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">You can now sign in to start using Epiderm.</p>
          <button onClick={() => navigate('/login')} className="btn-primary w-full">Go to Sign In</button>
        </motion.div>
      </div>
    )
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
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create your account</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Join Epiderm — free educational skin health analysis</p>
          </div>

          {serverError && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-3 mb-5 text-sm text-red-700 dark:text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{serverError}
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label className="label">Full name <span className="text-slate-400 font-normal">(optional)</span></label>
              <input type="text" className="input" placeholder="Jane Smith" {...register('full_name')} />
            </div>
            <div>
              <label className="label">Username</label>
              <input type="text" className={`input ${errors.username ? 'border-red-400' : ''}`} placeholder="jane_smith"
                {...register('username', { required: 'Username required', minLength: { value: 3, message: 'Min 3 chars' }, pattern: { value: /^[a-zA-Z0-9_-]+$/, message: 'Letters, numbers, _ - only' } })} />
              {errors.username && <p className="text-xs text-red-500 mt-1">{errors.username.message}</p>}
            </div>
            <div>
              <label className="label">Email address</label>
              <input type="email" className={`input ${errors.email ? 'border-red-400' : ''}`} placeholder="you@example.com"
                {...register('email', { required: 'Email required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className={`input pr-10 ${errors.password ? 'border-red-400' : ''}`}
                  placeholder="Min 8 characters"
                  {...register('password', { required: 'Password required', minLength: { value: 8, message: 'Min 8 characters' } })} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <label className="label">Confirm password</label>
              <input type={showPass ? 'text' : 'password'} className={`input ${errors.confirm_password ? 'border-red-400' : ''}`}
                placeholder="••••••••"
                {...register('confirm_password', { required: 'Please confirm', validate: v => v === password || 'Passwords do not match' })} />
              {errors.confirm_password && <p className="text-xs text-red-500 mt-1">{errors.confirm_password.message}</p>}
            </div>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 mt-0.5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                {...register('agree_terms', { required: 'You must agree to continue' })} />
              <span className="text-sm text-slate-600 dark:text-slate-400">
                I understand that Epiderm is an <strong>educational tool only</strong> and not a medical diagnostic device.
              </span>
            </label>
            {errors.agree_terms && <p className="text-xs text-red-500 -mt-2">{errors.agree_terms.message}</p>}

            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 text-base">
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>Creating account...
                </span>
              ) : (
                <span className="flex items-center gap-2"><UserPlus className="w-4 h-4" />Create Account</span>
              )}
            </button>
          </form>
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
