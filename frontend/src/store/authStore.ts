// Epiderm — Auth Store (Supabase edition)
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/services/supabase'
import { isMockMode, setMockMode, MOCK_USER } from '@/services/mockData'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: User | null) => void
  login: (user: User) => void
  logout: () => Promise<void>
  updateUser: (partial: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      login: (user) => set({ user, isAuthenticated: true }),

      logout: async () => {
        setMockMode(false)
        await supabase.auth.signOut().catch(() => {})
        set({ user: null, isAuthenticated: false })
      },

      updateUser: (partial) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...partial } : null,
        })),
    }),
    {
      name: 'epiderm-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)

// ── Supabase session sync ─────────────────────────────────────────────────────
// Keep the Zustand store in sync with Supabase auth events (token refresh,
// sign-out from another tab, OAuth callbacks, etc.).
// This runs once at module load — no component needed.
supabase.auth.onAuthStateChange((event, session) => {
  const store = useAuthStore.getState()

  if (isMockMode()) {
    if (!store.user) store.setUser(MOCK_USER)
    return
  }

  if (event === 'SIGNED_OUT' || !session) {
    // Clear local auth state on explicit sign-out or session loss
    store.setUser(null)
    return
  }

  if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') && session.user) {
    const sbUser = session.user
    // Only build a full User object if we don't already have one
    // (avoids overwriting profile data fetched after login)
    const current = store.user
    const merged: User = {
      id: sbUser.id,
      email: sbUser.email!,
      username:
        current?.username ||
        sbUser.user_metadata?.username ||
        sbUser.email!.split('@')[0],
      full_name: current?.full_name || sbUser.user_metadata?.full_name || '',
      language: current?.language || 'en',
      theme: current?.theme || 'light',
      is_verified: !!sbUser.email_confirmed_at,
      is_active: true,
      created_at: sbUser.created_at,
      avatar_url: current?.avatar_url || sbUser.user_metadata?.avatar_url,
      age: current?.age,
      gender: current?.gender,
      country: current?.country,
      timezone: current?.timezone,
      notification_prefs: current?.notification_prefs,
    }
    store.setUser(merged)
  }
})
