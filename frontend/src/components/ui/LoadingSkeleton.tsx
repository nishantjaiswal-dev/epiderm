// Epiderm — Loading Skeleton
import { clsx } from 'clsx'

interface SkeletonProps {
  className?: string
}

export default function LoadingSkeleton({ className }: SkeletonProps) {
  return <div className={clsx('skeleton', className)} aria-busy="true" aria-label="Loading..." />
}
