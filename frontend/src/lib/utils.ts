import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function truncate(str: string, maxLen = 60) {
  if (!str || str.length <= maxLen) return str;
  
  return str.slice(0, maxLen - 3) + '...';
}

export function formatDate(dateStr: string) {
  const date = new Date(dateStr)

  return date.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}