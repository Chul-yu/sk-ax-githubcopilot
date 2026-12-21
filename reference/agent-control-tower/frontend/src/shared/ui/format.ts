/**
 * Figure formatting for dashboards (team-design D6).
 * Large numbers use K/M/B suffixes so values of different size line up in narrow widgets.
 * Missing values render as "—", never as 0.
 */

const MISSING = '—';
const UNITS = [
  { base: 1e12, symbol: 'T' },
  { base: 1e9, symbol: 'B' },
  { base: 1e6, symbol: 'M' },
  { base: 1e3, symbol: 'K' },
] as const;

function trimZeros(text: string): string {
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text;
}

function isNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** 1234 → "1.2K", 3_400_000_000 → "3.4B", 12 → "12". */
export function formatCompact(value: number | null | undefined, digits = 1): string {
  if (!isNumber(value)) {
    return MISSING;
  }
  const size = Math.abs(value);
  for (let index = 0; index < UNITS.length; index += 1) {
    const { base, symbol } = UNITS[index];
    if (size >= base) {
      const scaled = Number((value / base).toFixed(digits));
      if (Math.abs(scaled) >= 1000 && index > 0) {
        const larger = UNITS[index - 1];
        return `${trimZeros((value / larger.base).toFixed(digits))}${larger.symbol}`;
      }
      return `${trimZeros(scaled.toFixed(digits))}${symbol}`;
    }
  }
  const rounded = Number(value.toFixed(Number.isInteger(value) ? 0 : digits));
  if (Math.abs(rounded) >= 1000) {
    return `${trimZeros((value / 1e3).toFixed(digits))}K`;
  }
  return trimZeros(rounded.toFixed(Number.isInteger(value) ? 0 : digits));
}

const integerFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** 12345 → "12,345". */
export function formatInteger(value: number | null | undefined): string {
  return isNumber(value) ? integerFormat.format(value) : MISSING;
}

/** USD with cents below $100, whole dollars above, or "$1.2K" when compact. */
export function formatUsd(value: number | null | undefined, options: { compact?: boolean } = {}): string {
  if (!isNumber(value)) {
    return MISSING;
  }
  if (options.compact && Math.abs(value) >= 1000) {
    return `${value < 0 ? '-' : ''}$${formatCompact(Math.abs(value))}`;
  }
  const digits = Math.abs(value) >= 100 ? 0 : 2;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** A ratio as a percentage: 0.0234 → "2.3%". */
export function formatPercent(ratio: number | null | undefined, digits = 1): string {
  return isNumber(ratio) ? `${(ratio * 100).toFixed(digits)}%` : MISSING;
}

/** "2026-11-30" → "11/30" without time-zone conversion. */
export function formatDay(isoDate: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(isoDate) ? `${isoDate.slice(5, 7)}/${isoDate.slice(8, 10)}` : isoDate;
}

export interface Change {
  /** (current - previous) / previous, or undefined when there is no usable baseline. */
  ratio: number | undefined;
  direction: 'up' | 'down' | 'flat' | 'none';
  /** "12.3%" without a sign; pair it with the direction word or arrow. */
  text: string;
}

/** Relative change against the previous period (Datadog "Change" pattern). */
export function changeBetween(current: number | null | undefined, previous: number | null | undefined): Change {
  if (!isNumber(current) || !isNumber(previous) || previous === 0) {
    return { ratio: undefined, direction: 'none', text: MISSING };
  }
  const ratio = (current - previous) / Math.abs(previous);
  const text = `${Math.abs(ratio * 100).toFixed(1)}%`;
  if (text === '0.0%') {
    return { ratio, direction: 'flat', text };
  }
  return { ratio, direction: ratio > 0 ? 'up' : 'down', text };
}
