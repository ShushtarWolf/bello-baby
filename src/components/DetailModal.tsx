import { useEffect, useState } from 'react'
import { colorName } from '../data/catalog'
import { formatCounter, formatToman } from '../lib/format'
import type { Product } from '../types'

type Props = {
  product: Product
  index: number
  total: number
  onClose: () => void
  onNavigate: (nextIndex: number) => void
  onAddToCart: (product: Product, size: string, color: string) => void
}

export function DetailModal({
  product,
  index,
  total,
  onClose,
  onNavigate,
  onAddToCart,
}: Props) {
  const [view, setView] = useState<'rack' | 'wear'>('rack')
  const [size, setSize] = useState(product.sizes[0])
  const [color, setColor] = useState(product.colors[0])
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setSize(product.sizes[0])
    setColor(product.colors[0])
    setView(product.rackImage ? 'rack' : 'wear')
    setAdded(false)
  }, [product])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const previewSrc =
    view === 'wear' && product.wearImage
      ? product.wearImage
      : (product.rackImage ?? product.image)

  const handleAdd = () => {
    onAddToCart(product, size, color)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1100)
  }

  return (
    <div className="detail-modal" role="dialog" aria-modal="true" aria-label={product.title}>
      <div className="detail-top">
        <button type="button" className="back-pill" onClick={onClose}>
          <span>بازگشت به رگال</span>
          <span aria-hidden="true">×</span>
        </button>

        <div className="detail-nav-pair">
          <button
            type="button"
            className="circle-arrow"
            aria-label="محصول قبلی"
            disabled={index <= 0}
            onClick={() => onNavigate(index - 1)}
          >
            →
          </button>
          <button
            type="button"
            className="circle-arrow"
            aria-label="محصول بعدی"
            disabled={index >= total - 1}
            onClick={() => onNavigate(index + 1)}
          >
            ←
          </button>
        </div>
      </div>

      <div className="detail-visual">
        <img
          src={previewSrc}
          alt={product.title}
          loading="eager"
          decoding="sync"
        />

        {product.rackImage && product.wearImage && (
          <div className="view-switch" role="tablist" aria-label="نمای محصول">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'rack'}
              className={view === 'rack' ? 'is-active' : ''}
              onClick={() => setView('rack')}
            >
              روی رگال
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'wear'}
              className={view === 'wear' ? 'is-active' : ''}
              onClick={() => setView('wear')}
            >
              پرو روی مدل
            </button>
          </div>
        )}
      </div>

      <div className="detail-sheet">
        <div className="detail-sheet-head">
          <div>
            <div className="eyebrow-index">
              <span dir="ltr">{formatCounter(index + 1, total)}</span>
              {' — '}
              <bdi dir="ltr" className="ltr-nowrap">{product.brand}</bdi>
            </div>
            <h2 className="detail-sheet-title">{product.title}</h2>
          </div>
          <div style={{ textAlign: 'left', flexShrink: 0 }}>
            <div className="rail-price">{formatToman(product.price)}</div>
            <span className="sample-tag" style={{ marginTop: 4 }}>قیمت نمونه</span>
          </div>
        </div>

        <p className="detail-sheet-desc">{product.subtitle}</p>

        {product.colors.length > 0 && (
          <div className="swatch-row">
            <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
              رنگ: {colorName(product, color)}
            </span>
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                className={`swatch-btn ${color === c ? 'is-selected' : ''}`}
                style={{ backgroundColor: c }}
                aria-label={`انتخاب رنگ ${colorName(product, c)}`}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>انتخاب سایز</span>
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>{product.fit}</span>
        </div>

        <div className="size-row">
          {product.sizes.map((s) => (
            <button
              key={s}
              type="button"
              className={`size-pill ${size === s ? 'is-selected' : ''}`}
              onClick={() => setSize(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <button type="button" className="pill-btn detail-cta" onClick={handleAdd}>
          {added ? '✓ به سبد اضافه شد' : `افزودن به سبد خرید — ${formatToman(product.price)}`}
        </button>
      </div>
    </div>
  )
}
