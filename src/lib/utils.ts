import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

export function calculateSavings(originalPrice: number, sharedPrice: number) {
  const savings = originalPrice - sharedPrice
  const savingsPercentage = ((savings / originalPrice) * 100).toFixed(0)
  return {
    amount: savings,
    percentage: savingsPercentage,
    monthly: savings,
    yearly: savings * 12
  }
}
