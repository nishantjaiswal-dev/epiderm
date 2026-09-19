// Epiderm — useScan hook
import { useMutation, useQuery } from '@tanstack/react-query'
import { predictionsApi } from '@/services/api'
import type { ScanResult } from '@/types'

/**
 * Mutation: upload an image file and run AI analysis.
 * Returns the full ScanResult on success.
 */
export function useAnalyzeScan() {
  return useMutation<ScanResult, Error, File>({
    mutationFn: async (file: File) => {
      const res = await predictionsApi.analyze(file)
      return res.data as ScanResult
    },
  })
}

/**
 * Query: fetch a previously stored scan result by ID.
 * Only runs when scanId is provided.
 */
export function useScanResult(scanId: string | undefined) {
  return useQuery<ScanResult>({
    queryKey: ['scan', scanId],
    queryFn: async () => {
      const res = await predictionsApi.getScan(scanId!)
      return res.data as ScanResult
    },
    enabled: !!scanId,
    staleTime: 1000 * 60 * 10, // scan results are immutable — cache for 10 min
  })
}
