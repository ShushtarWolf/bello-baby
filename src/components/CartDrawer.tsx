import { colorName, productById } from '../data/catalog'
import { formatToman, toFaDigits } from '../lib/format'
import type { CartItem } from '../types'

type Props = {
  items: CartItem[]
  onClose: () => void
  onChangeQty: (key: string, delta: number) => void
  onCheckout: () => void
}

export function CartDrawer({ items, onClose, onChangeQty, onCheckout }: Props) {
  const total = items.reduce((sum, item) => sum + productById(item.productId).price * item.qty, 0)

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="cart-drawer">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>سبد خرید شما</h2>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              {toFaDigits(items.reduce((s, i) => s + i.qty, 0))} قطعه انتخاب شده
            </span>
          </div>
          <button type="button" className="circle-arrow" aria-label="بستن سبد" onClick={onClose}>
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div style={{ padding: '42px 12px', textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
            سبد خرید شما هنوز خالی است. از رگال یا پرو زنده لباس دلخواهتان را اضافه کنید.
          </div>
        ) : (
          <>
            <div className="cart-list">
              {items.map((item) => {
                const product = productById(item.productId)
                return (
                  <div key={item.key} className="cart-item">
                    <img className="cart-thumb" src={product.image} alt={product.title} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.35 }}>
                        {product.title}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                        سایز {item.size} · رنگ {colorName(product, item.color)}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, marginTop: 4 }}>
                        {formatToman(product.price * item.qty)}
                      </div>
                    </div>
                    <div className="cart-qty">
                      <button
                        type="button"
                        aria-label="کاهش تعداد"
                        onClick={() => onChangeQty(item.key, -1)}
                      >
                        −
                      </button>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{toFaDigits(item.qty)}</span>
                      <button
                        type="button"
                        aria-label="افزایش تعداد"
                        onClick={() => onChangeQty(item.key, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 14, color: 'var(--ink-soft)', fontWeight: 600 }}>
                  جمع کل <span className="sample-tag" style={{ marginRight: 6 }}>قیمت نمونه</span>
                </span>
                <strong style={{ fontSize: 18, fontWeight: 800 }}>{formatToman(total)}</strong>
              </div>
              <button type="button" className="pill-btn detail-cta" onClick={onCheckout}>
                ثبت سفارش و ارسال در واتساپ / تلگرام
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
