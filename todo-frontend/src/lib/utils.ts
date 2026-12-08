import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function paisaToBdt(amountPaisa: number): number {
  return (amountPaisa || 0) / 100;
}

export function bdtToPaisa(bdt: number): number {
  return Math.round((bdt || 0) * 100);
}

export function formatBDT(amountPaisa: number): string {
  const bdt = paisaToBdt(amountPaisa);
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(bdt)
    .replace('BDT', '৳');
}

export function formatAmount(amountPaisa: number): string {
  return new Intl.NumberFormat('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paisaToBdt(amountPaisa));
}

export function formatDate(dateInput: string | Date | undefined): string {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
