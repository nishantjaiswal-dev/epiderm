// Epiderm — useHistory hook
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { historyApi } from '@/services/api'
import type { PaginatedHistory, HistoryStats } from '@/types'

interface ListParams {
  page?: number
  page_size?: number
  search?: string
  risk_level?: string
}

/** Paginated list of scan history for the current user */
export function useHistory(params: ListParams = {}) {
  return useQuery<PaginatedHistory>({
    queryKey: ['history', params],
    queryFn: async () => {
      const res = await historyApi.list(params)
      return res.data as PaginatedHistory
    },
    staleTime: 1000 * 60 * 2, // 2 min
  })
}

/** Aggregate stats (total, risk breakdown, most common class) */
export function useHistoryStats() {
  return useQuery<HistoryStats>({
    queryKey: ['history-stats'],
    queryFn: async () => {
      const res = await historyApi.getStats()
      return res.data as HistoryStats
    },
    staleTime: 1000 * 60 * 5, // 5 min
  })
}

/** Mutation: update doctor's notes on a scan record */
export function useUpdateNotes() {
  const qc = useQueryClient()
  return useMutation<unknown, Error, { scanId: string; notes: string }>({
    mutationFn: ({ scanId, notes }) => historyApi.updateNotes(scanId, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['history'] })
    },
  })
}

/** Mutation: delete a single scan record */
export function useDeleteScan() {
  const qc = useQueryClient()
  return useMutation<unknown, Error, string>({
    mutationFn: (scanId) => historyApi.deleteItem(scanId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['history'] })
      qc.invalidateQueries({ queryKey: ['history-stats'] })
    },
  })
}

/** Mutation: delete ALL scan records for the current user */
export function useDeleteAllHistory() {
  const qc = useQueryClient()
  return useMutation<unknown, Error, void>({
    mutationFn: () => historyApi.deleteAll(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['history'] })
      qc.invalidateQueries({ queryKey: ['history-stats'] })
    },
  })
}
