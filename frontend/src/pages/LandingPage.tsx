// Epiderm — Landing Page
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield, Brain, Zap, FileText, Globe, Lock,
  ChevronRight, Check, ArrowRight,
  Microscope, Activity,
} from 'lucide-react'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' },
  }),
}

const FEATURES = [
  { icon: Brain, title: 'AI-Powered Analysis', desc: 'Deep learning model trained on dermoscopy images classifies 8 skin lesion types with probability scores.' },
  { icon: Microscope, title: 'Grad-CAM Heatmaps', desc: 'Explainable AI shows exactly which regions of your image influenced the prediction.' },
  { icon: FileText, title: 'PDF Reports', desc: 'Generate professional reports with QR codes, confidence scores, and educational guidance.' },
  { icon: Activity, title: 'Risk Assessment', desc: 'Color-coded risk levels (Low / Medium / High) with actionable next steps.' },
  { icon: Globe, title: 'Multilingual', desc: 'Available in 7 languages: English, Hindi, Spanish, French, German, Chinese, Japanese.' },
  { icon: Lock, title: 'Privacy First', desc: 'JWT-secured accounts, encrypted storage, and full data export or deletion at any time.' },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Upload Image', desc: 'Drag and drop or capture a photo of the skin lesion (JPEG, PNG, or WEBP).' },
  { step: '02', title: 'AI Inference', desc: 'The ResNet-50 model preprocesses the image and predicts the most likely condition.' },
  { step: '03', title: 'Visualize Results', desc: 'See the Grad-CAM heatmap, confidence scores, and probability distribution.' },
  { step: '04', title: 'Learn & Consult', desc: 'Read educational guidance, download your report, and find a dermatologist.' },
]

const STATS = [
  { value: '8', label: 'Skin Conditions', icon: Microscope },
  { value: 'Grad-CAM', label: 'Explainable AI', icon: Brain },
  { value: '7', label: 'Languages', icon: Globe },
  { value: 'HTTPS', label: 'Encrypted & Secure', icon: Lock },
]

const FAQ = [
  {
    q: 'Is Epiderm a medical diagnostic tool?',
    a: 'No. Epiderm is strictly an educational AI assistant. It should not replace professional medical advice, diagnosis, or treatment. Always consult a qualified dermatologist for any skin concerns.',
  },
  {
    q: 'How accurate is the AI model?',
    a: 'The accuracy depends on the model you place in backend/models/model.pth. The platform is designed to work with state-of-the-art dermoscopy classification models, but no AI tool achieves 100% accuracy. This is why professional consultation is always recommended.',
  },
  {
    q: 'Is my data private?',
    a: 'Yes. Your images and scan history are stored securely under your authenticated account. You can delete individual scans or your entire history at any time. We never share your data with third parties.',
  },
  {
    q: 'What image types are supported?',
    a: 'Epiderm accepts JPEG, PNG, and WEBP images up to 10 MB. For best results, use well-lit, focused dermoscopy or clinical photographs.',
  },
  {
    q: 'Can I use this on mobile?',
    a: 'Yes. Epiderm is fully responsive and works on smartphones and tablets. You can also capture images directly from your camera.',
  },
]

function HeroAnimation() {
  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Glow rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-72 h-72 rounded-full border border-primary-200 dark:border-primary-800 animate-pulse-slow" />
        <div className="absolute w-56 h-56 rounded-full border border-purple-200 dark:border-purple-800 animate-pulse-slow" style={{ animationDelay: '0.5s' }} />
      </div>
      {/* Central card */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 mx-auto w-64 glass rounded-3xl p-6 shadow-2xl border border-white/30"
      >
        {/* AI scan visualization */}
        <div className="w-full aspect-square rounded-2xl bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/40 dark:to-purple-900/40 flex items-center justify-center mb-4 overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-purple-500/20" />
          {/* Scan line animation */}
          <motion.div
            animate={{ y: [-80, 80, -80] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary-500 to-transparent"
          />
          <Brain className="w-20 h-20 text-primary-400 dark:text-primary-500" />
        </div>
        {/* Result preview */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Analysis</span>
            <span className="text-xs font-bold text-primary-600 dark:text-primary-400">Complete</span>
          </div>
          <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-3 border border-green-100 dark:border-green-800">
            <p className="text-xs font-semibold text-green-700 dark:text-green-400">Nevus (Benign Mole)</p>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex-1 h-1.5 bg-green-100 dark:bg-green-900 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '87%' }}
                  transition={{ delay: 1, duration: 1.2, ease: 'easeOut' }}
                  className="h-full bg-green-500 rounded-full"
                />
              </div>
              <span className="text-xs font-bold text-green-600 dark:text-green-400">87%</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Shield className="w-3 h-3 text-green-500" />
            <span>Low risk — Educational result only</span>
          </div>
        </div>
      </motion.div>

      {/* Floating badges */}
      <motion.div
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        className="absolute -left-4 top-1/3 glass rounded-xl px-3 py-2 shadow-lg border border-white/30 text-xs font-medium text-slate-700 dark:text-slate-300"
      >
        <span className="text-purple-500">●</span> Grad-CAM Active
      </motion.div>
      <motion.div
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="absolute -right-4 bottom-1/3 glass rounded-xl px-3 py-2 shadow-lg border border-white/30 text-xs font-medium text-slate-700 dark:text-slate-300"
      >
        <span className="text-green-500">●</span> Secure & Private
      </motion.div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-purple-900/20" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-200/30 dark:bg-primary-900/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-200/30 dark:bg-purple-900/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <div>
            <motion.div
              initial="hidden"
              animate="visible"
              custom={0}
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800 text-primary-700 dark:text-primary-300 text-sm font-medium mb-6"
            >
              <Zap className="w-4 h-4" />
              Educational AI Platform — Not a Medical Device
            </motion.div>

            <motion.h1
              initial="hidden"
              animate="visible"
              custom={1}
              variants={fadeUp}
              className="text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight"
            >
              Skin Health{' '}
              <span className="text-gradient">Awareness</span>
              {' '}Powered by AI
            </motion.h1>

            <motion.p
              initial="hidden"
              animate="visible"
              custom={2}
              variants={fadeUp}
              className="mt-6 text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg"
            >
              Upload a skin lesion image and receive an AI-generated educational analysis — including condition classification, Grad-CAM visualizations, and evidence-based guidance to discuss with your dermatologist.
            </motion.p>

            <motion.div
              initial="hidden"
              animate="visible"
              custom={3}
              variants={fadeUp}
              className="mt-8 flex flex-wrap gap-4"
            >
              <Link to="/signup" className="btn-primary text-base px-6 py-3 gap-2">
                Start Free Analysis <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-secondary text-base px-6 py-3">
                Sign in
              </Link>
            </motion.div>

            <motion.div
              initial="hidden"
              animate="visible"
              custom={4}
              variants={fadeUp}
              className="mt-8 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400"
            >
              {['Free to use', 'No credit card', 'HTTPS encrypted', '7 languages'].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green-500" />
                  {item}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: AI animation */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          >
            <HeroAnimation />
          </motion.div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <section className="py-16 bg-slate-50 dark:bg-slate-800/50 border-y border-slate-100 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {STATS.map(({ value, label, icon: Icon }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-3">
                <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="section-heading"
          >
            How It Works
          </motion.h2>
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={1}
            variants={fadeUp}
            className="section-subheading mx-auto"
          >
            From image upload to educational insight in seconds.
          </motion.p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {HOW_IT_WORKS.map(({ step, title, desc }, i) => (
            <motion.div
              key={step}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
              className="relative"
            >
              {i < HOW_IT_WORKS.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-primary-200 to-transparent dark:from-primary-800 z-0" />
              )}
              <div className="card p-6 relative z-10 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50 dark:bg-slate-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="section-heading">
              Everything You Need
            </motion.h2>
            <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} variants={fadeUp} className="section-subheading mx-auto">
              A complete skin health education platform built with modern AI and security.
            </motion.p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.5}
                variants={fadeUp}
                className="card p-6 hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <div className="w-11 h-11 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Disclaimer Banner ─────────────────────────────────────────────── */}
      <section className="py-12 bg-amber-50 dark:bg-amber-900/20 border-y border-amber-100 dark:border-amber-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/50 mb-4">
            <Shield className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          </div>
          <h3 className="text-xl font-bold text-amber-900 dark:text-amber-200 mb-3">
            Important Medical Disclaimer
          </h3>
          <p className="text-amber-700 dark:text-amber-300 leading-relaxed">
            Epiderm is an <strong>educational AI assistant</strong> and is <strong>NOT a replacement for professional medical diagnosis</strong>.
            The AI analysis provided is for awareness and educational purposes only. Skin cancer and other dermatological conditions
            require diagnosis by a licensed dermatologist using proper clinical examination and testing.
            Do not make any medical decisions based solely on this platform's output.
          </p>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────────────── */}
      <section className="py-24 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="section-heading">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4">
          {FAQ.map(({ q, a }, i) => (
            <motion.details
              key={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
              className="card p-5 group"
            >
              <summary className="flex items-center justify-between cursor-pointer text-slate-900 dark:text-white font-medium list-none gap-4">
                {q}
                <ChevronRight className="w-4 h-4 text-slate-400 group-open:rotate-90 transition-transform flex-shrink-0" />
              </summary>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{a}</p>
            </motion.details>
          ))}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-br from-primary-600 to-purple-700">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-4xl font-extrabold text-white mb-4"
          >
            Start Your Free Skin Analysis
          </motion.h2>
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={1}
            variants={fadeUp}
            className="text-primary-100 text-lg mb-8"
          >
            Educational insights in seconds. Always consult a dermatologist for medical advice.
          </motion.p>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={2}
            variants={fadeUp}
          >
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-primary-700 font-bold text-base hover:bg-primary-50 transition-colors shadow-xl"
            >
              Create Free Account <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="py-10 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Epiderm</span>
            <span>— Educational AI Platform</span>
          </div>
          <p className="text-center">
            © {new Date().getFullYear()} Epiderm. Not a medical device. For educational use only.
          </p>
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-primary-600 transition-colors">Sign in</Link>
            <Link to="/signup" className="hover:text-primary-600 transition-colors">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
