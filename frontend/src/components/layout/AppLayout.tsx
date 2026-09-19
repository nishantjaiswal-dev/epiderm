// Epiderm — Authenticated App Layout with Sidebar
import { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import {
  LayoutDashboard, ScanLine, Clock, User, Settings, LogOut,
  Menu, Sun, Moon, ChevronRight, Bell, Shield,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { clsx } from 'clsx'

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, labelKey: 'nav_dashboard' },
  { path: '/scan', icon: ScanLine, labelKey: 'nav_scan' },
  { path: '/history', icon: Clock, labelKey: 'nav_history' },
  { path: '/profile', icon: User, labelKey: 'nav_profile' },
  { path: '/settings', icon: Settings, labelKey: 'nav_settings' },
]

function ThemeToggle() {
  const user = useAuthStore((s) => s.user)
  const updateUser = useAuthStore((s) => s.updateUser)
  const isDark = user?.theme === 'dark'
  const toggle = () => {
    const newTheme = isDark ? 'light' : 'dark'
    updateUser({ theme: newTheme })
    document.documentElement.classList.toggle('dark', newTheme === 'dark')
  }
  return (
    <button onClick={toggle} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" aria-label="Toggle theme">
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  )
}

export default function AppLayout() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-100 dark:border-slate-700">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-md">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-slate-900 dark:text-white leading-tight">Epiderm</p>
          <p className="text-xs text-slate-400">AI Skin Assistant</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main navigation">
        {navItems.map(({ path, icon: Icon, labelKey }) => {
          const active = location.pathname === path
          return (
            <Link key={path} to={path} onClick={() => setSidebarOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              )}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className={clsx('w-5 h-5 flex-shrink-0', active && 'text-primary-600 dark:text-primary-400')} />
              {t(labelKey)}
              {active && <ChevronRight className="w-4 h-4 ml-auto text-primary-500" />}
            </Link>
          )
        })}
      </nav>

      <div className="mx-3 mb-4">
        <Link to="/scan" onClick={() => setSidebarOpen(false)}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-purple-600 text-white text-sm font-semibold shadow-md hover:opacity-95 transition-all">
          <ScanLine className="w-4 h-4" /> New Scan
        </Link>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-700 p-3">
        <div className="flex items-center gap-3 p-2 rounded-xl">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            {(user?.full_name || user?.username || user?.email || 'U')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
              {user?.full_name || user?.username || user?.email}
            </p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 mt-1 rounded-xl text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
          <LogOut className="w-4 h-4" /> {t('nav_logout')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden">
      <aside className="hidden lg:flex flex-col w-60 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 flex-shrink-0">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-slate-800 z-50 lg:hidden shadow-2xl">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between px-4 lg:px-6 h-16 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Open menu">
            <Menu className="w-5 h-5" />
          </button>
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">Epiderm</span>
          </div>
          <div className="hidden lg:block">
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
              {navItems.find((n) => n.path === location.pathname) &&
                t(navItems.find((n) => n.path === location.pathname)!.labelKey)}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" aria-label="Notifications">
              <Bell className="w-5 h-5" />
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <Outlet />
          </motion.div>
        </main>

        <div className="border-t border-slate-100 dark:border-slate-700 bg-amber-50 dark:bg-amber-900/20 px-4 py-2">
          <p className="text-xs text-amber-700 dark:text-amber-400 text-center">
            ⚕ <strong>Educational Tool Only:</strong> Epiderm is NOT a medical diagnostic tool. Always consult a qualified dermatologist.
          </p>
        </div>
      </div>
    </div>
  )
}
