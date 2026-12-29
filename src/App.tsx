import { useMemo, useState } from 'react'
import { BagConfirmModal } from './components/BagConfirmModal'
import { CartDrawer } from './components/CartDrawer'
import { DetailModal } from './components/DetailModal'
import { Header } from './components/Header'
import { RailSection } from './components/RailSection'
import { TryOnSection } from './components/TryOnSection'
import { ACCESSORIES, BRAND, HANGABLE, PRODUCTS } from './data/catalog'
import { formatToman } from './lib/format'
import type { CartItem, Product } from './types'

export function App() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [orderCode, setOrderCode] = useState('BB-1042')

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart])

  const selectedIndex = useMemo(
    () => (selectedProduct ? PRODUCTS.findIndex((p) => p.id === selectedProduct.id) : -1),
    [selectedProduct],
  )

  const handleAddToCart = (product: Product, size: string, color: string) => {
    const key = `${product.id}__${size}__${color}`
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key)
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...prev, { key, productId: product.id, size, color, qty: 1 }]
    })
  }

  const handleChangeQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    )
  }

  const handleCheckout = () => {
    if (cart.length === 0) return
    setOrderCode(`BB-${Math.floor(1000 + Math.random() * 9000)}`)
    setCartOpen(false)
    setConfirmOpen(true)
  }

  return (
    <>
      <Header cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main>
        {/* Section 1: Hale-inspired scroll & swipe clothing rail (8 hangable garments) */}
        <RailSection items={HANGABLE} onSelectProduct={(p) => setSelectedProduct(p)} />

        {/* Section 2: Hale-inspired Try It On with consistent baby mannequin */}
        <TryOnSection items={HANGABLE} onSelectProduct={(p) => setSelectedProduct(p)} />

        {/* Section 3: Complete the look — Sneakers & Bee Backpack (bello-09 & bello-10) */}
        <section id="accessories" className="acc-section" aria-label="ست و اکسسوری کودک">
          <div className="section-inner">
            <div className="section-head">
              <div className="tryon-eyebrow">تکمیل استایل</div>
              <h2 className="section-title">کفش و اکسسوری کودک</h2>
            </div>

            <div className="acc-grid">
              {ACCESSORIES.map((item) => (
                <article key={item.id} className="acc-card">
                  <div className="acc-img-wrap">
                    <img src={item.image} alt={item.title} loading="eager" decoding="async" />
                  </div>
                  <div>
                    <div className="eyebrow-index">
                      <bdi dir="ltr" className="ltr-nowrap">{item.brand}</bdi>
                    </div>
                    <h3 className="acc-card-title">{item.title}</h3>
                    <p className="acc-card-sub">{item.subtitle}</p>
                  </div>
                  <div className="acc-card-foot">
                    <div>
                      <div className="rail-price">{formatToman(item.price)}</div>
                      <span className="sample-tag" style={{ marginTop: 4 }}>قیمت نمونه</span>
                    </div>
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={() => setSelectedProduct(item)}
                    >
                      انتخاب سایز
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Editorial Brand Pillars & Contact (Hale-style numbered rules) */}
        <section id="studio" className="studio-section" aria-label="درباره بلو بیبی">
          <div className="section-inner">
            <div className="pillar-list">
              <div className="pillar-row">
                <div className="pillar-num" dir="ltr">۰۱</div>
                <h3 className="pillar-title">برندهای اورجینال کودک</h3>
                <p className="pillar-body">
                  گزیده‌ای از لباس‌های اورجینال کودک و نوزاد از برندهای{' '}
                  <bdi dir="ltr" className="ltr-nowrap">U.S. Polo Assn.</bdi>
                  <bdi dir="rtl" className="brand-sep">،</bdi>{' '}
                  <bdi dir="ltr" className="ltr-nowrap">H&amp;M</bdi>
                  <bdi dir="rtl" className="brand-sep">،</bdi>{' '}
                  <bdi dir="ltr" className="ltr-nowrap">Zara</bdi>{' و '}
                  <bdi dir="ltr" className="ltr-nowrap">Benetton</bdi>.
                </p>
              </div>
              <div className="pillar-row">
                <div className="pillar-num" dir="ltr">۰۲</div>
                <h3 className="pillar-title">ارسال سریع به سراسر ایران</h3>
                <p className="pillar-body">
                  بسته‌بندی مرتب و ارسال سریع به تهران و تمام شهرهای ایران بلافاصله پس از تایید سفارش.
                </p>
              </div>
              <div className="pillar-row">
                <div className="pillar-num" dir="ltr">۰۳</div>
                <h3 className="pillar-title">مشاوره سایز و سفارش مستقیم</h3>
                <p className="pillar-body">
                  قیمت‌های نمایش داده شده نمونه هستند. برای استعلام قیمت روز و مشاوره دقیق سایز کودک، مستقیماً در واتساپ یا تلگرام پیام بدهید.
                </p>
              </div>
            </div>

            <div className="studio-contact">
              <div className="studio-links">
                <a
                  className="pill-btn"
                  href={BRAND.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  سفارش در واتساپ (<bdi dir="ltr" className="ltr-nowrap">{BRAND.phone}</bdi>)
                </a>
                <a
                  className="pill-btn pill-btn-outline"
                  href={BRAND.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  تلگرام <bdi dir="ltr" className="ltr-nowrap">{BRAND.telegramHandle}</bdi>
                </a>
                <a
                  className="pill-btn pill-btn-outline"
                  href={BRAND.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  اینستاگرام <bdi dir="ltr" className="ltr-nowrap">{BRAND.handle}</bdi>
                </a>
              </div>

              <div className="studio-foot-note">
                <span>{BRAND.nameFa} — ده قطعه برگزیده رگال</span>
                <bdi dir="ltr" className="ltr-nowrap">{BRAND.handle}</bdi>
              </div>
            </div>
          </div>
        </section>
      </main>

      {selectedProduct && (
        <DetailModal
          product={selectedProduct}
          index={selectedIndex}
          total={PRODUCTS.length}
          onClose={() => setSelectedProduct(null)}
          onNavigate={(idx) => {
            if (idx >= 0 && idx < PRODUCTS.length) setSelectedProduct(PRODUCTS[idx])
          }}
          onAddToCart={handleAddToCart}
        />
      )}

      {cartOpen && (
        <CartDrawer
          items={cart}
          onClose={() => setCartOpen(false)}
          onChangeQty={handleChangeQty}
          onCheckout={handleCheckout}
        />
      )}

      {confirmOpen && (
        <BagConfirmModal
          items={cart}
          orderCode={orderCode}
          onClose={() => setConfirmOpen(false)}
        />
      )}
    </>
  )
}

export default App
