const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']

export function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => FA_DIGITS[Number(digit)] ?? digit)
}

export function formatToman(amount: number): string {
  const grouped = Math.round(amount).toLocaleString('en-US')
  return `${toFaDigits(grouped)} تومان`
}

export function formatCounter(current: number, total: number): string {
  const pad = (n: number) => toFaDigits(String(n).padStart(2, '0'))
  return `${pad(current)} / ${pad(total)}`
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
