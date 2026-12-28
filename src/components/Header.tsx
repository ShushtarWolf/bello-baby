import { BRAND } from '../data/catalog'
import { toFaDigits } from '../lib/format'

type Props = {
  cartCount: number
  onOpenCart: () => void
  onOpenCatalog: () => void
}

export function Header({ cartCount, onOpenCart, onOpenCatalog }: Props) {
  return (
    <header className="header">
      <div className="brand">
        <img src={`${import.meta.env.BASE_URL}profile.jpg`} alt="" />
        <div>
          <strong>{BRAND.name}</strong>
          <span>{BRAND.handle} · ارسال سریع سراسر ایران</span>
        </div>
      </div>
      <div className="header-actions">
        <button className="icon-btn" type="button" onClick={onOpenCatalog} aria-label="همه محصولات">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <button className="icon-btn" type="button" onClick={onOpenCart} aria-label="سبد خرید">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 8h12l-1 11H7L6 8Z" stroke="currentColor" strokeWidth="1.8" />
            <path d="M9 8V7a3 3 0 0 1 6 0v1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          {cartCount > 0 ? <span className="badge">{toFaDigits(cartCount)}</span> : null}
        </button>
      </div>
    </header>
  )
}
