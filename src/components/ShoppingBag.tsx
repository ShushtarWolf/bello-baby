export function ShoppingBag({ part }: { part: 'back' | 'front' }) {
  if (part === 'back') {
    return (
      <svg className="bag bag-back" viewBox="0 0 220 240" aria-hidden="true">
        <path d="M48 78c8-34 28-48 62-48s54 14 62 48" fill="none" stroke="#c4a484" strokeWidth="7" strokeLinecap="round" />
        <path d="M34 86h152l-8 28H42L34 86Z" fill="#efe0d0" />
      </svg>
    )
  }

  return (
    <svg className="bag bag-front" viewBox="0 0 220 240" aria-hidden="true">
      <defs>
        <linearGradient id="bagFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf4" />
          <stop offset="1" stopColor="#f3e4d4" />
        </linearGradient>
        <linearGradient id="bagSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e7d3c0" />
          <stop offset="1" stopColor="#f7ebdf" />
        </linearGradient>
      </defs>
      <path d="M28 96h164l-12 122H40L28 96Z" fill="url(#bagFront)" />
      <path d="M28 96h18l8 122H40L28 96Z" fill="url(#bagSide)" opacity="0.9" />
      <path d="M174 96h18l-12 122h-16l10-122Z" fill="#ead8c6" />
      <path d="M28 96h164" stroke="#e2cbb6" strokeWidth="3" />
      <text x="110" y="162" textAnchor="middle" fontFamily="Vazirmatn, sans-serif" fontSize="22" fontWeight="800" fill="#2f6bff">
        Bello
      </text>
      <text x="110" y="186" textAnchor="middle" fontFamily="Vazirmatn, sans-serif" fontSize="16" fontWeight="700" fill="#241f2b">
        Baby
      </text>
    </svg>
  )
}
