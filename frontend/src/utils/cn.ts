// Epiderm — Class name utility
// Merges Tailwind classes safely (handles conditional classes and deduplication)
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
