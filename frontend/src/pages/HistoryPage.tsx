// Epiderm — History Page
import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Trash2, ScanLine, Filter, Clock, ChevronRight, AlertTriangle, FileText } from 'lucide-react'
import { format } from 'date-fns'
import { historyApi, reportsApi } from '@/services/api'
import type { ScanRecord, PaginatedHistory } from '@/types'
import RiskBadge from '@/components/ui/RiskBadge'
import LoadingSkeleton from '@/components/ui/LoadingSkeleton'

const RISK_FILTERS = [
  { value: '', label: 'All' },
  { value: 'high', label: 'High Risk' },
  { value: 'medium', label: 'Medium Risk' },
  { value: 'low', label: 'Low Risk' },
]

export default function HistoryPage() {
  const [data, setData] = useState<PaginatedHistory | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('')
  const [page, setPage] = useState(1)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [generatingReport, setGeneratingReport] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await historyApi.list({ page, page_size: 10, search: search || undefined, risk_level: riskFilter || undefined })
      setData(res.data)
    } catch { /* ignore */ }
    finally { setLoading(false) }
  }, [page, search, riskFilter])

  useEffect(() => { load() }, [load])

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load() }, 400)
    return () => clearTimeout(t)
  }, [search])

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await historyApi.deleteItem(id)
      load()
    } catch { /* ignore */ }
    finally { setDeletingId(null) }
  }

  const handleDeleteAll = async () => {
    try {
      await historyApi.deleteAll()
      setConfirmDeleteAll(false)
      setPage(1)
      load()
    } catch { /* ignore */ }
  }

  const handleGenerateReport = async (scanId: string) => {
    setGeneratingReport(scanId)
    try {
      const res = await reportsApi.generate(scanId)
      window.open(res.data.report_url, '_blank')
    } catch { /* ignore */ }
    finally { setGeneratingReport(null) }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-6 h-6 text-primary-600" />
            Scan History
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {data?.total ?? 0} scan{data?.total !== 1 ? 's' : ''} total
          </p>
        </div>
        {(data?.total ?? 0) > 0 && (
          <button
            onClick={() => setConfirmDeleteAll(true)}
            className="btn-danger gap-2 text-sm self-start"
          >
            <Trash2 className="w-4 h-4" />
            Delete All
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search by condition or filename..."
            className="input pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            className="input"
            value={riskFilter}
            onChange={(e) => { setRiskFilter(e.target.value); setPage(1) }}
          >
            {RISK_FILTERS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Delete all confirmation */}
      <AnimatePresence>
        {confirmDeleteAll && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="card p-5 border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-red-800 dark:text-red-300">Delete all scan history?</p>
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                  This will permanently delete all {data?.total} scans. This action cannot be undone.
                </p>
                <div className="flex gap-2 mt-3">
                  <button onClick={handleDeleteAll} className="btn-danger text-sm">Yes, delete all</button>
                  <button onClick={() => setConfirmDeleteAll(false)} className="btn-secondary text-sm">Cancel</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <LoadingSkeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
      ) : !data?.items.length ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-4">
            <ScanLine className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">No scans found</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-5">
            {search || riskFilter ? 'Try adjusting your search or filter.' : 'Upload your first image to get started.'}
          </p>
          {!search && !riskFilter && (
            <Link to="/scan" className="btn-primary">Start Scanning</Link>
          )}
        </div>
      ) : (
        <div className="card divide-y divide-slate-50 dark:divide-slate-700/50 overflow-hidden">
          {data.items.map((scan: ScanRecord, i) => (
            <motion.div
              key={scan.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group"
            >
              {/* Thumbnail */}
              <Link to={`/scan/results/${scan.id}`} className="flex-shrink-0">
                <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-700 overflow-hidden">
                  {scan.gradcam_overlay_path ? (
                    <img src={scan.gradcam_overlay_path} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ScanLine className="w-6 h-6 text-slate-400" />
                    </div>
                  )}
                </div>
              </Link>

              {/* Info */}
              <Link to={`/scan/results/${scan.id}`} className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {scan.predicted_class || 'Pending...'}
                </p>
                <p className="text-xs text-slate-400 mt-0.5 truncate">{scan.original_filename}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {format(new Date(scan.created_at), 'MMM d, yyyy · h:mm a')}
                </p>
              </Link>

              {/* Risk + confidence */}
              <div className="flex-shrink-0 text-right hidden sm:block">
                {scan.risk_level && <RiskBadge level={scan.risk_level} />}
                {scan.confidence && (
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mt-1">
                    {(scan.confidence * 100).toFixed(0)}%
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleGenerateReport(scan.id)}
                  disabled={generatingReport === scan.id}
                  className="p-2 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                  title="Generate report"
                >
                  <FileText className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(scan.id)}
                  disabled={deletingId === scan.id}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  title="Delete scan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <Link to={`/scan/results/${scan.id}`} className="p-2 rounded-lg text-slate-300 dark:text-slate-600 hover:text-primary-600">
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.total_pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary text-sm px-4"
          >
            Previous
          </button>
          <span className="text-sm text-slate-500 dark:text-slate-400 px-3">
            Page {page} of {data.total_pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(data.total_pages, p + 1))}
            disabled={page === data.total_pages}
            className="btn-secondary text-sm px-4"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
