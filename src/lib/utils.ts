import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Fusionne les classes Tailwind de manière sécurisée sans doublon
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formate un montant en Franc CFA (XOF)
 * Convention SAPÉA : Montant entier avec séparateur d'espace suivi de 'FCFA'
 * Exemple: 12500 -> "12 500 FCFA"
 */
export function formatFCFA(amount: number): string {
  if (isNaN(amount)) return '0 FCFA';
  const rounded = Math.round(amount);
  return new Intl.NumberFormat('fr-CI', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(rounded) + ' FCFA';
}

/**
 * Calcule la commission SAPÉA de 12 % sur un montant éligible
 * Hors frais de livraison
 */
export function calculateCommission(eligibleAmount: number, rate = 0.12): number {
  if (eligibleAmount <= 0) return 0;
  return Math.round(eligibleAmount * rate);
}

/**
 * Formate une date au format français standard (fuseau Africa/Abidjan)
 */
export function formatDateFR(dateString: string | Date): string {
  const d = typeof dateString === 'string' ? new Date(dateString) : dateString;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Abidjan',
  }).format(d);
}
