// Epiderm — useProfile hook
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { profileApi, settingsApi } from '@/services/api'
import { useAuthStore } from '@/store/authStore'
import type { User } from '@/types'

/** Fetch the current user's profile from the backend */
export function useProfile() {
  return useQuery<User>({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await profileApi.get()
      return res.data as User
    },
    staleTime: 1000 * 60 * 5,
  })
}

/** Mutation: update profile fields. Keeps Zustand store in sync. */
export function useUpdateProfile() {
  const qc = useQueryClient()
  const updateUser = useAuthStore((s) => s.updateUser)
  return useMutation<User, Error, Partial<User>>({
    mutationFn: async (data) => {
      const res = await profileApi.update(data as Record<string, unknown>)
      return res.data as User
    },
    onSuccess: (updated) => {
      updateUser(updated)
      qc.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}

/** Mutation: delete account. Signs user out on success. */
export function useDeleteAccount() {
  const logout = useAuthStore((s) => s.logout)
  return useMutation<unknown, Error, void>({
    mutationFn: () => profileApi.delete(),
    onSuccess: () => logout(),
  })
}

/** Fetch app-level settings */
export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const res = await settingsApi.get()
      return res.data
    },
    staleTime: 1000 * 60 * 10,
  })
}

/** Mutation: update app-level settings */
export function useUpdateSettings() {
  const qc = useQueryClient()
  return useMutation<unknown, Error, Record<string, unknown>>({
    mutationFn: (data) => settingsApi.update(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] })
    },
  })
}
