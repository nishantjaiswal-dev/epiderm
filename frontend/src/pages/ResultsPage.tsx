// Epiderm — Results Page with Grad-CAM figure panel
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ScanLine, AlertTriangle, ChevronRight, FileText,
  BookOpen, Shield, Clock, Download, Eye,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer,
} from 'recharts'
import { predictionsApi, reportsApi } from '@/services/api'
import type { ScanResult } from '@/types'
import RiskBadge from '@/components/ui/RiskBadge'
import LoadingSkeleton from '@/components/ui/LoadingSkeleton'
import { format } from 'date-fns'

const RISK_STYLE = {
  low:    { border: 'border-green-200 dark:border-green-800',  bg: 'bg-green-50 dark:bg-green-900/20',  text: 'text-green-700 dark:text-green-400' },
  medium: { border: 'border-orange-200 dark:border-orange-800', bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-700 dark:text-orange-400' },
  high:   { border: 'border-red-200 dark:border-red-800',    bg: 'bg-red-50 dark:bg-red-900/20',    text: 'text-red-700 dark:text-red-400' },
}

const CHART_COLORS = ['#8E4726','#A85A2E','#BC8640','#D6A057','#EDB98A']

export default function ResultsPage() {
  const { scanId } = useParams<{ scanId: string }>()
  const [result, setResult]         = useState<ScanResult | null>(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [imgMode, setImgMode]       = useState<'figure'|'original'|'heatmap'|'overlay'>('figure')
  const [generatingReport, setGen]  = useState(false)
  const [reportUrl, setReportUrl]   = useState<string|null>(null)

  useEffect(() => {
    if (!scanId) return
    predictionsApi.getScan(scanId)
      .then(r => setResult(r.data))
      .catch(() => setError('Could not load scan results.'))
      .finally(() => setLoading(false))
  }, [scanId])

  const handleReport = async () => {
    if (!scanId) return
    setGen(true)
    try {
      const r = await reportsApi.generate(scanId)
      setReportUrl(r.data.report_url)
      window.open(r.data.report_url, '_blank')
    } catch { /* ignore */ }
    finally { setGen(false) }
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto space-y-6">
      <LoadingSkeleton className="h-8 w-48 rounded-xl" />
      <LoadingSkeleton className="h-80 rounded-2xl" />
      <LoadingSkeleton className="h-48 rounded-2xl" />
    </div>
  )

  if (error || !result) return (
    <div className="max-w-xl mx-auto mt-16 text-center">
      <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Results Not Found</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6">{error}</p>
      <Link to="/scan" className="btn-primary">New Scan</Link>
    </div>
  )

  const { prediction, disease_info, image } = result
  const risk = (prediction?.risk_level || 'low') as 'low'|'medium'|'high'
  const rs   = RISK_STYLE[risk]

  // Image sources
  const imgSrc: Record<string, string|undefined> = {
    figure:   (image as any)?.gradcam_figure_url  || image?.gradcam_overlay_url,
    original: image?.original_url,
    heatmap:  image?.gradcam_heatmap_url,
    overlay:  image?.gradcam_overlay_url,
  }

  // Chart data
  const chartData = (prediction?.top_predictions || []).map((p: any, i: number) => ({
    name:  p.class?.length > 14 ? p.class.slice(0,13)+'…' : p.class,
    full:  p.class,
    value: Math.round((p.probability || 0) * 100),
    fill:  CHART_COLORS[i] || '#C9A88C',
  }))

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Clock className="w-3.5 h-3.5" />
            {result.created_at ? format(new Date(result.created_at), 'MMM d, yyyy · h:mm a') : ''}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analysis Results</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/scan" className="btn-secondary gap-2 text-sm">
            <ScanLine className="w-4 h-4" /> New Scan
          </Link>
          <Link to="/history" className="btn-ghost gap-1 text-sm">
            History <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl p-4">
        <Shield className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-700 dark:text-amber-300">
          <strong>Educational Result Only.</strong> {result.disclaimer}
        </p>
      </div>

      {/* ── Grad-CAM figure (main visual) ─────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:12 }}
        animate={{ opacity:1, y:0 }}
        className="card overflow-hidden"
      >
        {/* Image viewer */}
        <div className="bg-slate-900 relative">
          <img
            key={imgMode}
            src={imgSrc[imgMode] || ''}
            alt={`${imgMode} view`}
            className="w-full object-contain max-h-96"
            style={{ background: '#111' }}
          />

          {/* View toggle tabs */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 bg-black/60 backdrop-blur-sm rounded-xl p-1">
            {([
              ['figure',   'Full Panel'],
              ['original', 'Original'],
              ['heatmap',  'Heatmap'],
              ['overlay',  'Overlay'],
            ] as const).map(([mode, label]) => (
              <button
                key={mode}
                onClick={() => setImgMode(mode as any)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  imgMode === mode
                    ? 'bg-white text-slate-900'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Grad-CAM explanation */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-700 flex items-start gap-2">
          <Eye className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <strong className="text-slate-700 dark:text-slate-300">Grad-CAM Visualization</strong> — 
            Warm colours (red/yellow) highlight regions the AI focused on most. 
            The full panel shows original image, attention heatmap, and overlay side-by-side.
            For educational understanding only.
          </p>
        </div>
      </motion.div>

      {/* ── Prediction card + chart ────────────────────────────────────── */}
      <div className="grid lg:grid-cols-2 gap-5">

        {/* Prediction */}
        <motion.div
          initial={{ opacity:0, x:-12 }}
          animate={{ opacity:1, x:0 }}
          transition={{ delay:0.1 }}
          className={`card p-5 border ${rs.border} ${rs.bg}`}
        >
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                Predicted Condition
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {prediction?.predicted_class}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {disease_info?.full_name}
              </p>
            </div>
            <RiskBadge level={risk} large />
          </div>

          {/* Confidence bar */}
          <div className="mb-3">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Confidence</span>
              <span className={`font-bold ${rs.text}`}>
                {prediction?.confidence_percentage?.toFixed(1)}%
              </span>
            </div>
            <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width:0 }}
                animate={{ width: `${prediction?.confidence_percentage || 0}%` }}
                transition={{ duration:1, delay:0.3, ease:'easeOut' }}
                className={`h-full rounded-full ${
                  risk==='high' ? 'bg-red-500' : risk==='medium' ? 'bg-orange-500' : 'bg-green-500'
                }`}
              />
            </div>
          </div>

          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {prediction?.inference_time_ms?.toFixed(0)}ms · Model v{prediction?.model_version}
          </p>
        </motion.div>

        {/* Probability chart */}
        {chartData.length > 0 && (
          <motion.div
            initial={{ opacity:0, x:12 }}
            animate={{ opacity:1, x:0 }}
            transition={{ delay:0.15 }}
            className="card p-5"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Probability Distribution
            </h3>
            <ResponsiveContainer width="100%" height={175}>
              <BarChart data={chartData} layout="vertical"
                        margin={{ top:0, right:30, left:0, bottom:0 }}>
                <XAxis type="number" domain={[0,100]} tick={{ fontSize:10 }}
                       tickFormatter={v => `${v}%`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize:10 }} width={105} />
                <Tooltip formatter={(v:number,_:string,p:any) => [`${v}%`, p.payload?.full || '']}
                         contentStyle={{ fontSize:11 }} />
                <Bar dataKey="value" radius={[0,4,4,0]}>
                  {chartData.map((e:any,i:number) => <Cell key={i} fill={e.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {/* ── Disease educational info ───────────────────────────────────── */}
      {disease_info && (
        <motion.div
          initial={{ opacity:0, y:12 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.25 }}
          className="card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Educational Information</h3>
            <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
              Not medical advice
            </span>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
            {disease_info.description}
          </p>

          <div className="grid sm:grid-cols-2 gap-6">
            {disease_info.symptoms?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Common Symptoms</h4>
                <ul className="space-y-1">
                  {disease_info.symptoms.slice(0,5).map((s:string) => (
                    <li key={s} className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0 mt-1.5" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {disease_info.risk_factors?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Risk Factors</h4>
                <ul className="space-y-1">
                  {disease_info.risk_factors.slice(0,5).map((r:string) => (
                    <li key={r} className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0 mt-1.5" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {disease_info.when_to_consult && (
            <div className="mt-5 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wide mb-1">
                When to See a Doctor
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                {disease_info.when_to_consult}
              </p>
            </div>
          )}

          {disease_info.prevention?.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Prevention</h4>
              <div className="flex flex-wrap gap-2">
                {disease_info.prevention.map((p:string) => (
                  <span key={p} className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-full">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Actions */}
      <motion.div
        initial={{ opacity:0 }}
        animate={{ opacity:1 }}
        transition={{ delay:0.35 }}
        className="flex flex-wrap gap-3"
      >
        <button onClick={handleReport} disabled={generatingReport} className="btn-primary gap-2">
          <FileText className="w-4 h-4" />
          {generatingReport ? 'Generating…' : 'Download Report'}
        </button>
        {reportUrl && (
          <a href={reportUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary gap-2">
            <Download className="w-4 h-4" /> Open Report
          </a>
        )}
        <Link to="/scan" className="btn-secondary gap-2">
          <ScanLine className="w-4 h-4" /> New Scan
        </Link>
        <Link to="/history" className="btn-ghost gap-1">
          History <ChevronRight className="w-4 h-4" />
        </Link>
      </motion.div>
    </div>
  )
}
