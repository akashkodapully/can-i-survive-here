/**
 * Multi-currency system.
 *
 * The engine computes everything in a single BASE currency (INR) so all the
 * carefully-calibrated cost coefficients stay consistent. Every monetary value
 * is converted to a city's local currency only at the display edge. FX rates
 * are static today but isolated here so a live API can drop in later.
 */

export const CURRENCY_CODES = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "AED",
  "SGD",
  "JPY",
  "CAD",
  "AUD",
  "CHF",
  "SEK",
  "DKK",
  "NZD",
  "KRW",
  "THB",
  "HKD",
  "MXN",
  "PLN",
] as const;
export type CurrencyCode = (typeof CURRENCY_CODES)[number];

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  /** 1 unit of this currency = `fxToINR` rupees (the engine's base unit). */
  fxToINR: number;
  /** Indian-style lakh/crore grouping for compaction. */
  indianGrouping?: boolean;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  INR: { code: "INR", symbol: "₹", name: "Indian Rupee", locale: "en-IN", fxToINR: 1, indianGrouping: true },
  USD: { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US", fxToINR: 83 },
  EUR: { code: "EUR", symbol: "€", name: "Euro", locale: "de-DE", fxToINR: 90 },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", locale: "en-GB", fxToINR: 105 },
  AED: { code: "AED", symbol: "د.إ", name: "UAE Dirham", locale: "en-AE", fxToINR: 22.6 },
  SGD: { code: "SGD", symbol: "S$", name: "Singapore Dollar", locale: "en-SG", fxToINR: 62 },
  JPY: { code: "JPY", symbol: "¥", name: "Japanese Yen", locale: "ja-JP", fxToINR: 0.56 },
  CAD: { code: "CAD", symbol: "C$", name: "Canadian Dollar", locale: "en-CA", fxToINR: 61 },
  AUD: { code: "AUD", symbol: "A$", name: "Australian Dollar", locale: "en-AU", fxToINR: 55 },
  CHF: { code: "CHF", symbol: "Fr", name: "Swiss Franc", locale: "de-CH", fxToINR: 94 },
  SEK: { code: "SEK", symbol: "kr", name: "Swedish Krona", locale: "sv-SE", fxToINR: 8 },
  DKK: { code: "DKK", symbol: "kr", name: "Danish Krone", locale: "da-DK", fxToINR: 12 },
  NZD: { code: "NZD", symbol: "NZ$", name: "NZ Dollar", locale: "en-NZ", fxToINR: 51 },
  KRW: { code: "KRW", symbol: "₩", name: "Korean Won", locale: "ko-KR", fxToINR: 0.062 },
  THB: { code: "THB", symbol: "฿", name: "Thai Baht", locale: "th-TH", fxToINR: 2.4 },
  HKD: { code: "HKD", symbol: "HK$", name: "Hong Kong Dollar", locale: "en-HK", fxToINR: 10.6 },
  MXN: { code: "MXN", symbol: "Mex$", name: "Mexican Peso", locale: "es-MX", fxToINR: 4.5 },
  PLN: { code: "PLN", symbol: "zł", name: "Polish Złoty", locale: "pl-PL", fxToINR: 21 },
};

export function currencyMeta(code: CurrencyCode): CurrencyMeta {
  return CURRENCIES[code] ?? CURRENCIES.INR;
}

/** Convert a base-currency (INR) amount into a local currency amount. */
export function inrToLocal(amountInr: number, code: CurrencyCode): number {
  return amountInr / currencyMeta(code).fxToINR;
}

/** Convert a local-currency amount into the base currency (INR). */
export function localToInr(amountLocal: number, code: CurrencyCode): number {
  return amountLocal * currencyMeta(code).fxToINR;
}

/** Convert between any two currencies (via the INR base). */
export function convert(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  return inrToLocal(localToInr(amount, from), to);
}

/**
 * Format a BASE-currency (INR) amount for display in `code`. Pass `compact` for
 * abbreviated forms (lakh/crore for INR, K/M/B elsewhere).
 */
export function formatMoney(
  amountInr: number,
  code: CurrencyCode,
  opts?: { compact?: boolean; decimals?: number },
): string {
  const meta = currencyMeta(code);
  const value = inrToLocal(amountInr, code);
  const { compact = false, decimals = 0 } = opts ?? {};
  const rounded = Math.round(value);
  const abs = Math.abs(rounded);

  if (compact) {
    if (meta.indianGrouping) {
      if (abs >= 1_00_00_000) return `${meta.symbol}${(value / 1_00_00_000).toFixed(2)}Cr`;
      if (abs >= 1_00_000) return `${meta.symbol}${(value / 1_00_000).toFixed(2)}L`;
      if (abs >= 1_000) return `${meta.symbol}${(value / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
    } else {
      if (abs >= 1_000_000_000) return `${meta.symbol}${(value / 1_000_000_000).toFixed(2)}B`;
      if (abs >= 1_000_000) return `${meta.symbol}${(value / 1_000_000).toFixed(2)}M`;
      if (abs >= 1_000) return `${meta.symbol}${(value / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}K`;
    }
  }

  try {
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
    }).format(rounded);
  } catch {
    return `${meta.symbol}${new Intl.NumberFormat("en-US").format(rounded)}`;
  }
}

/** Compact local number (no currency symbol) — used in axis ticks etc. */
export function formatMoneyShort(amountInr: number, code: CurrencyCode): string {
  return formatMoney(amountInr, code, { compact: true });
}

/** Format an amount that is ALREADY in the local currency (e.g. raw city data). */
export function formatLocal(
  amountLocal: number,
  code: CurrencyCode,
  opts?: { compact?: boolean; decimals?: number },
): string {
  return formatMoney(localToInr(amountLocal, code), code, opts);
}
