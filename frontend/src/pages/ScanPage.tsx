// Epiderm — Scan Page (Image Upload + Analysis)
import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Camera, X, ScanLine, AlertTriangle, CheckCircle, ImageIcon } from 'lucide-react'
import { predictionsApi } from '@/services/api'
import { isMockMode, MOCK_PRESETS, type MockSamplePreset } from '@/services/mockData'

const MAX_MB = 10
const ACCEPTED = { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] }

type UploadState = 'idle' | 'preview' | 'uploading' | 'error'

export default function ScanPage() {
  const navigate = useNavigate()
  const [state, setState] = useState<UploadState>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [progress, setProgress] = useState(0)

  const onDrop = useCallback((accepted: File[], rejected: any[]) => {
    if (rejected.length > 0) {
      const reason = rejected[0]?.errors?.[0]?.code
      if (reason === 'file-too-large') setErrorMsg(`File too large. Maximum size is ${MAX_MB} MB.`)
      else setErrorMsg('Invalid file type. Please upload JPEG, PNG, or WEBP.')
      setState('error')
      return
    }
    if (accepted.length > 0) {
      const f = accepted[0]
      setFile(f)
      setPreview(URL.createObjectURL(f))
      setState('preview')
      setErrorMsg('')
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    maxSize: MAX_MB * 1024 * 1024,
    disabled: state === 'uploading',
  })

  const clearFile = () => {
    if (preview) URL.revokeObjectURL(preview)
    setFile(null)
    setPreview(null)
    setState('idle')
    setErrorMsg('')
  }

  const handleAnalyze = async () => {
    if (!file) return
    setState('uploading')
    setProgress(0)

    // Simulate progress animation while waiting
    const progressInterval = setInterval(() => {
      setProgress((p) => Math.min(p + Math.random() * 15, 85))
    }, 400)

    try {
      const res = await predictionsApi.analyze(file)
      clearInterval(progressInterval)
      setProgress(100)
      const scanId = res.data.scan_id
      setTimeout(() => navigate(`/scan/results/${scanId}`), 300)
    } catch (err: any) {
      clearInterval(progressInterval)
      const detail = err?.response?.data?.detail
      if (err?.response?.status === 503) {
        setErrorMsg('The AI model is not available. Please ensure model.pth is configured and restart the server.')
      } else {
        setErrorMsg(detail || 'Analysis failed. Please try again with a different image.')
      }
      setState('error')
    }
  }

  const handleRunPreset = (preset: MockSamplePreset) => {
    setState('uploading')
    setPreview(preset.original_url)
    setProgress(25)
    setTimeout(() => setProgress(75), 200)
    setTimeout(() => {
      setProgress(100)
      navigate(`/scan/results/${preset.id}`)
    }, 550)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ScanLine className="w-6 h-6 text-primary-600" />
          New Skin Analysis
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Upload a clear photo of the skin lesion for AI-powered educational analysis.
        </p>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl p-4">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-700 dark:text-amber-300">
          <strong>Educational use only.</strong> This tool is not a substitute for professional medical examination.
          Always consult a qualified dermatologist for any skin concerns.
        </p>
      </div>

      {/* Upload area */}
      <div className="card overflow-hidden">
        <AnimatePresence mode="wait">
          {state === 'uploading' ? (
            <motion.div
              key="uploading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-10 flex flex-col items-center gap-6"
            >
              {/* Preview thumbnail */}
              {preview && (
                <div className="w-32 h-32 rounded-2xl overflow-hidden border-4 border-primary-100 dark:border-primary-900 shadow-lg">
                  <img src={preview} alt="Uploaded" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Animated scan effect */}
              <div className="relative w-48 h-48 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-primary-200 dark:border-primary-800 animate-ping opacity-20" />
                <div className="absolute inset-4 rounded-full border-2 border-primary-300 dark:border-primary-700 animate-ping opacity-30" style={{ animationDelay: '0.3s' }} />
                <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                  <ScanLine className="w-10 h-10 text-primary-600 dark:text-primary-400 animate-pulse" />
                </div>
                {/* Scan line */}
                <motion.div
                  animate={{ y: [-60, 60, -60] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-primary-500 to-transparent"
                />
              </div>

              <div className="text-center">
                <p className="text-lg font-semibold text-slate-900 dark:text-white">Analyzing your image...</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Running AI inference and generating Grad-CAM visualization
                </p>
              </div>

              {/* Progress bar */}
              <div className="w-full max-w-sm">
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full"
                  />
                </div>
                <p className="text-xs text-slate-400 text-center mt-2">{Math.round(progress)}%</p>
              </div>
            </motion.div>
          ) : state === 'preview' ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              <div className="relative">
                <img
                  src={preview!}
                  alt="Preview"
                  className="w-full max-h-80 object-contain rounded-xl bg-slate-50 dark:bg-slate-700"
                />
                <button
                  onClick={clearFile}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white dark:bg-slate-800 shadow-md flex items-center justify-center text-slate-600 hover:text-red-500 transition-colors"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{file?.name}</p>
                  <p className="text-xs text-slate-400">{((file?.size || 0) / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={clearFile} className="btn-secondary flex-1">
                  Choose different
                </button>
                <button onClick={handleAnalyze} className="btn-primary flex-1">
                  <ScanLine className="w-4 h-4" />
                  Analyze Image
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Error state */}
              {state === 'error' && (
                <div className="mx-6 mt-6 flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-3 text-sm text-red-700 dark:text-red-400">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  {errorMsg}
                </div>
              )}

              {/* Drop zone */}
              <div
                {...getRootProps()}
                className={`m-6 border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                  isDragActive
                    ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-slate-200 dark:border-slate-600 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50/50 dark:hover:bg-primary-900/10'
                }`}
              >
                <input {...getInputProps()} aria-label="Upload skin lesion image" />
                <div className="flex flex-col items-center gap-4">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${isDragActive ? 'bg-primary-100 dark:bg-primary-900/40' : 'bg-slate-100 dark:bg-slate-700'}`}>
                    {isDragActive
                      ? <Upload className="w-8 h-8 text-primary-600 dark:text-primary-400 animate-bounce" />
                      : <ImageIcon className="w-8 h-8 text-slate-400" />
                    }
                  </div>
                  <div>
                    <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
                      {isDragActive ? 'Drop your image here' : 'Drag & drop or click to upload'}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">JPEG, PNG, WEBP — up to {MAX_MB} MB</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="btn-secondary text-sm">Browse Files</span>
                  </div>
                </div>
              </div>

              {/* Camera option note */}
              <div className="flex items-center gap-2 px-6 pb-6 text-xs text-slate-400 dark:text-slate-500">
                <Camera className="w-3.5 h-3.5" />
                <span>On mobile, you can capture directly from your camera.</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mock Test Samples (Supabase History) */}
      {isMockMode() && (
        <div className="card p-5 space-y-3 border border-primary-200 dark:border-primary-800 bg-primary-50/30 dark:bg-primary-900/10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Proceed with a Demo Image?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose a test image from Supabase history to proceed without uploading your own file.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleRunPreset(MOCK_PRESETS[0])}
              className="btn-primary text-xs px-3 py-2 whitespace-nowrap self-start sm:self-auto"
            >
              Proceed with Demo Image
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MOCK_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleRunPreset(preset)}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-primary-50/40 dark:hover:bg-primary-900/20 text-left transition-colors"
              >
                <img
                  src={preset.original_url}
                  alt={preset.label}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {preset.label}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{preset.filename}</p>
                </div>
                <span className="text-xs font-medium text-primary-600 dark:text-primary-400">
                  Use →
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Tips for best results</h3>
        <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
          {[
            'Use good, even lighting — natural daylight works best',
            'Keep the camera steady and focused directly on the lesion',
            'Fill most of the frame with the skin area of concern',
            'Avoid shadows, blur, or obstructions',
            'Use dermoscopy images if available for higher accuracy',
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
