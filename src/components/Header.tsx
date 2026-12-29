import { BRAND } from '../data/catalog'
import { toFaDigits } from '../lib/format'

type Props = {
  cartCount: number
  onOpenCart: () => void
}

export function Header({ cartCount, onOpenCart }: Props) {
  return (
    <header className="site-header">
      <a href="#rail" className="header-brand" aria-label={BRAND.nameFa}>
        <span className="header-brand-dot" aria-hidden="true" />
        <span>{BRAND.nameFa}</span>
      </a>

      <nav className="header-nav" aria-label="بخش‌های صفحه">
        <a href="#rail">رگال</a>
        <a href="#tryon">پرو زنده</a>
        <a href="#accessories">ست و اکسسوری</a>
        <a href="#studio">درباره ما</a>
      </nav>

      <button
        type="button"
        className="header-bag"
        onClick={onOpenCart}
        aria-label={`سبد خرید (${toFaDigits(cartCount)})`}
      >
        <span>سبد</span>
        <span className={`header-bag-count ${cartCount > 0 ? 'has-items' : ''}`}>
          {toFaDigits(cartCount)}
        </span>
      </button>
    </header>
  )
}
