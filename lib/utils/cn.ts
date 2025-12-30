import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges Tailwind CSS classes with clsx and tailwind-merge.
 * Handles conditional classes, arrays, and objects.
 * Resolves Tailwind class conflicts (e.g., p-2 and p-4 -> p-4).
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
