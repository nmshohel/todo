/**
 * Currency conversion and formatting utilities for BDT (৳)
 *
 * All financial amounts are stored as integer poisha (1 BDT = 100 poisha)
 * to avoid floating-point inaccuracies.
 */

export function paisaToBdt(amountPaisa: number): number {
  return Number((amountPaisa / 100).toFixed(2));
}

export function bdtToPaisa(amountBdt: number): number {
  return Math.round(amountBdt * 100);
}

export function formatAmount(amountPaisa: number): string {
  return paisaToBdt(amountPaisa).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatBDT(amountPaisa: number): string {
  const bdt = paisaToBdt(amountPaisa);
  return `৳${bdt.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export { formatDate, toInputDate } from './date';
