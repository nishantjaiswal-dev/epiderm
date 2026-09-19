// Epiderm — Dashboard Page
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ScanLine, Clock, TrendingUp, AlertTriangle, CheckCircle, Activity, ArrowRight, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/store/authStore'
import { historyApi } from '@/services/api'
import type { ScanRecord, HistoryStats } from '@/types'
import { format } from 'date-fns'
import RiskBadge from '@/components/ui/RiskBadge'
import LoadingSkeleton from '@/components/ui/LoadingSkeleton'

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
}

function StatCard({ icon: Icon, label, value, color, delay }: {
  icon: any; label: string; value: number | string; color: string; delay: number
}) {
  return (
    <motion.div
      custom={delay}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="card p-5 flex items-center gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </motion.div>
  )
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [stats, setStats] = useState<HistoryStats | null>(null)
  const [recentScans, setRecentScans] = useState<ScanRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, historyRes] = await Promise.all([
          historyApi.getStats(),
          historyApi.list({ page: 1, page_size: 5 }),
        ])
        setStats(statsRes.data)
        setRecentScans(historyRes.data.items)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Welcome header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {greeting}, {user?.full_name?.split(' ')[0] || user?.username} 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Here's your skin health overview
          </p>
        </div>
        <Link to="/scan" className="btn-primary gap-2 self-start sm:self-auto">
          <ScanLine className="w-4 h-4" />
          {t('quick_scan')}
        </Link>
      </motion.div>

      {/* Stats grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <LoadingSkeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Activity}
            label={t('total_scans')}
            value={stats?.total_scans ?? 0}
            color="bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400"
            delay={0}
          />
          <StatCard
            icon={AlertTriangle}
            label={t('high_risk')}
            value={stats?.high_risk ?? 0}
            color="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
            delay={1}
          />
          <StatCard
            icon={TrendingUp}
            label={t('medium_risk')}
            value={stats?.medium_risk ?? 0}
            color="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
            delay={2}
          />
          <StatCard
            icon={CheckCircle}
            label={t('low_risk')}
            value={stats?.low_risk ?? 0}
            color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
            delay={3}
          />
        </div>
      )}

      {/* Quick scan CTA (when no scans) */}
      {!loading && stats?.total_scans === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-8 text-center border-2 border-dashed border-primary-200 dark:border-primary-800"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-4">
            <ScanLine className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            {t('no_scans_yet')}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">{t('start_first_scan')}</p>
          <Link to="/scan" className="btn-primary">
            Start Your First Scan
          </Link>
        </motion.div>
      )}

      {/* Recent scans */}
      {!loading && recentScans.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="card overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-500" />
              <h2 className="font-semibold text-slate-900 dark:text-white">{t('recent_scans')}</h2>
            </div>
            <Link to="/history" className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
            {recentScans.map((scan, i) => (
              <motion.div
                key={scan.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
              >
                <Link
                  to={`/scan/results/${scan.id}`}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                >
                  {/* Thumbnail or placeholder */}
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {scan.gradcam_overlay_path ? (
                      <img
                        src={scan.gradcam_overlay_path}
                        alt="Scan thumbnail"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ScanLine className="w-5 h-5 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {scan.predicted_class || 'Processing...'}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {format(new Date(scan.created_at), 'MMM d, yyyy · h:mm a')}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    {scan.risk_level && <RiskBadge level={scan.risk_level} />}
                    {scan.confidence && (
                      <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                        {(scan.confidence * 100).toFixed(0)}%
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Most common class */}
      {!loading && stats?.most_common_class && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-5 flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">Most Frequent Finding</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">{stats.most_common_class}</p>
          </div>
          <Link to="/history" className="btn-secondary gap-2 text-sm">
            View History <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      )}

      {/* Disclaimer reminder */}
      <div className="text-center">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          All analyses are for educational purposes only. Consult a dermatologist for medical advice.
        </p>
      </div>
    </div>
  )
}
