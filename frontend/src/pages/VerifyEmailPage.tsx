// Epiderm — Verify Email Page (Supabase handles this automatically)
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle } from 'lucide-react'

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-purple-900/20" />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="relative card p-10 text-center max-w-md w-full shadow-xl">
        <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-7 h-7 text-green-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Email Verified!</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">
          Your email has been verified. You can now sign in to your Epiderm account.
        </p>
        <Link to="/login" className="btn-primary w-full">Sign In</Link>
      </motion.div>
    </div>
  )
}
