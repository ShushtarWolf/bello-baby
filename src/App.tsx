import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { HangerRack } from './components/HangerRack'
import { ShoppingBag } from './components/ShoppingBag'
import { StyleStage } from './components/StyleStage'
import { BRAND, HANGABLE, PRODUCTS, colorName, productById } from './data/catalog'
import { useCountUp } from './hooks/useCountUp'
import { formatToman, toFaDigits } from './lib/format'
import type { CartItem, Product, Scene } from './types'

function defaultSize(product: Product) {
  return product.sizes[0] ?? ''
}

function cartKey(productId: string, size: string, color: string) {
  return `${productId}|${size}|${color}`
}

function buildOrderText(items: CartItem[], total: number, code: string) {
  const lines = [
    `سلام، سفارش از بلو بیبی`,
    `کد سفارش: ${code}`,
    '',
    ...items.map((item, index) => {
      const product = productById(item.productId)
          return `${toFaDigits(index + 1)}. ${product.title} | سایز ${item.size} | رنگ ${colorName(product, item.color)} | ${toFaDigits(item.qty)} عدد | ${formatToman(product.price * item.qty)}`
    }),
    '',
    `جمع نمونه: ${formatToman(total)}`,
    'قیمت‌ها نمونه‌اند و نهایی از طریق واتس‌اپ اعلام می‌شود.',
  ]
  return lines.join('\n')
}

export default function App() {
  const [scene, setScene] = useState<Scene>('rack')
  const [rackIndex, setRackIndex] = useState(0)
  const [activeId, setActiveId] = useState(HANGABLE[0].id)
  const [styledId, setStyledId] = useState(HANGABLE[0].id)
  const [size, setSize] = useState(defaultSize(HANGABLE[0]))
  const [color, setColor] = useState(HANGABLE[0].colors[0])
  const [showOriginal, setShowOriginal] = useState(false)
  const [shoes, setShoes] = useState(false)
  const [backpack, setBackpack] = useState(false)
  const [match, setMatch] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [orderCode, setOrderCode] = useState('')
  const [toast, setToast] = useState('')
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 960px)').matches)

  const active = productById(activeId)
  const styledGarment = productById(active.hangable ? active.id : styledId)
  const hangIndex = Math.max(0, HANGABLE.findIndex((item) => item.id === styledGarment.id))

  useEffect(() => {
    const media = window.matchMedia('(min-width: 960px)')
    const onChange = () => setDesktop(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const rest = PRODUCTS.slice(2)
    rest.forEach((product) => {
      const image = new Image()
      image.src = product.image
    })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 1800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const selectProduct = (product: Product, nextScene: Scene = scene) => {
    setActiveId(product.id)
    setSize(defaultSize(product))
    setColor(product.colors[0])
    setShowOriginal(false)
    if (product.hangable) {
      setStyledId(product.id)
      const nextIndex = HANGABLE.findIndex((item) => item.id === product.id)
      if (nextIndex >= 0) setRackIndex(nextIndex)
    }
    setScene(nextScene)
  }

  const openStyle = () => {
    if (!active.hangable) {
      if (active.id === 'bello-09') setShoes(true)
      if (active.id === 'bello-10') setBackpack(true)
      const garment = productById(styledId)
      setActiveId(garment.id)
      setSize(defaultSize(garment))
      setColor(garment.colors[0])
      const nextIndex = HANGABLE.findIndex((item) => item.id === garment.id)
      if (nextIndex >= 0) setRackIndex(nextIndex)
    }
    setScene('style')
  }

  const onRackIndex = (index: number) => {
    const product = HANGABLE[index]
    if (!product) return
    setRackIndex(index)
    setActiveId(product.id)
    setStyledId(product.id)
    setSize(defaultSize(product))
    setColor(product.colors[0])
  }

  const outfitIds = useMemo(() => {
    const ids = [styledGarment.id]
    if (scene === 'style') {
      if (match && (styledGarment.category === 'top' || styledGarment.category === 'outerwear')) ids.push('bello-08')
      if (shoes) ids.push('bello-09')
      if (backpack) ids.push('bello-10')
    } else if (!active.hangable) {
      return [active.id]
    }
    return ids
  }, [active.hangable, active.id, backpack, match, scene, shoes, styledGarment.category, styledGarment.id])

  const outfitTotal = outfitIds.reduce((sum, id) => sum + productById(id).price, 0)
  const shownPrice = useCountUp(scene === 'style' ? outfitTotal : active.price)
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const cartTotal = cart.reduce((sum, item) => sum + productById(item.productId).price * item.qty, 0)
  const shownCartTotal = useCountUp(cartTotal)

  const addItem = (product: Product, chosenSize = size, chosenColor = color) => {
    const key = cartKey(product.id, chosenSize, chosenColor)
    setCart((current) => {
      const existing = current.find((item) => item.key === key)
      if (existing) {
        return current.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item))
      }
      return [...current, { key, productId: product.id, size: chosenSize, color: chosenColor, qty: 1 }]
    })
  }

  const addCurrent = () => {
    addItem(active)
    setCartOpen(true)
    setToast('به سبد اضافه شد')
  }

  const addOutfit = () => {
    outfitIds.forEach((id) => {
      const product = productById(id)
      addItem(product, id === styledGarment.id ? size : defaultSize(product), id === styledGarment.id ? color : product.colors[0])
    })
    setCartOpen(true)
    setToast('ست به سبد اضافه شد')
  }

  const styleForMe = () => {
    setShoes(true)
    setBackpack(true)
    if (styledGarment.category === 'top' || styledGarment.category === 'outerwear') setMatch(true)
  }

  const sendOrder = () => {
    if (cart.length === 0) return
    const code = `BB-${toFaDigits(String(Math.floor(100000 + Math.random() * 900000)))}`
    setOrderCode(code)
    setCartOpen(false)
    setScene('confirm')
  }

  const orderText = orderCode ? buildOrderText(cart, cartTotal, orderCode) : ''
  const whatsappHref = `${BRAND.whatsapp}?text=${encodeURIComponent(orderText)}`

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderText)
      setToast('متن سفارش کپی شد')
    } catch {
      setToast('کپی انجام نشد')
    }
  }

  const resetStore = () => {
    setScene('rack')
    setCart([])
    setShoes(false)
    setBackpack(false)
    setMatch(false)
    setOrderCode('')
    setShowOriginal(false)
  }

  const sheetExpanded = scene === 'focus' || scene === 'style'

  return (
    <div className="app" data-scene={scene}>
      <div className={`shell${desktop ? ' desktop' : ''}`}>
        {scene !== 'confirm' ? (
          <Header
            cartCount={cartCount}
            onOpenCart={() => setCartOpen(true)}
            onOpenCatalog={() => setCatalogOpen(true)}
          />
        ) : null}

        <main className="stage">
          {scene === 'rack' ? (
            <HangerRack
              items={HANGABLE}
              index={rackIndex}
              onIndexChange={onRackIndex}
              onOpen={() => setScene('focus')}
            />
          ) : null}

          {scene === 'focus' ? (
            <motion.div
              className="focus-garment"
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            >
              {showOriginal ? (
                <img className="photo" src={active.original} alt={`عکس اصلی ${active.title}`} />
              ) : (
                <img src={active.image} alt={active.title} />
              )}
            </motion.div>
          ) : null}

          {scene === 'style' ? (
            <StyleStage
              product={styledGarment}
              shoes={shoes || active.id === 'bello-09'}
              backpack={backpack || active.id === 'bello-10'}
              match={match}
              onPrev={() => {
                const next = HANGABLE[Math.max(0, hangIndex - 1)]
                if (next) selectProduct(next, 'style')
              }}
              onNext={() => {
                const next = HANGABLE[Math.min(HANGABLE.length - 1, hangIndex + 1)]
                if (next) selectProduct(next, 'style')
              }}
            />
          ) : null}

          {scene === 'confirm' ? (
            <ConfirmView
              items={cart}
              code={orderCode}
              total={cartTotal}
              whatsappHref={whatsappHref}
              onCopy={copyOrder}
              onBack={resetStore}
            />
          ) : null}

          {scene === 'focus' || scene === 'style' ? (
            <button
              className="back-btn"
              type="button"
              aria-label="بازگشت"
              onClick={() => setScene(scene === 'style' ? 'focus' : 'rack')}
            >
              →
            </button>
          ) : null}
        </main>

        {scene !== 'confirm' ? (
          <section className={`sheet${sheetExpanded ? ' expanded' : ''}${scene === 'style' ? ' style-sheet' : ''}`}>
            <div className="price-row">
              <div className="price">{formatToman(shownPrice)}</div>
              <span className="example">قیمت نمونه</span>
            </div>
            <h1>{active.title}</h1>
            <div className="brand-tag">{active.brand}</div>
            {scene !== 'rack' ? <p className="subtitle">{active.subtitle}</p> : null}

            <div className="swatches" aria-label="رنگ">
              {active.colors.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  className="swatch"
                  style={{ background: swatch }}
                  aria-pressed={color === swatch}
                  aria-label={`رنگ ${colorName(active, swatch)}`}
                  onClick={() => setColor(swatch)}
                />
              ))}
            </div>

            {scene === 'focus' || scene === 'style' ? (
              <>
                {scene === 'focus' ? (
                  <button className="ghost-link" type="button" onClick={() => setShowOriginal((value) => !value)}>
                    {showOriginal ? 'نمایش برش محصول' : 'عکس اصلی'}
                  </button>
                ) : null}
                <div className="sizes" aria-label="سایز">
                  {active.sizes.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="size-pill"
                      aria-pressed={size === option}
                      onClick={() => setSize(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {scene === 'style' ? (
              <div className="chips">
                <button className="chip" type="button" aria-pressed={shoes} onClick={() => setShoes((value) => !value)}>
                  کتانی بنتون
                </button>
                <button className="chip" type="button" aria-pressed={backpack} onClick={() => setBackpack((value) => !value)}>
                  کوله زنبوری
                </button>
                {active.category === 'top' || active.category === 'outerwear' ? (
                  <button className="chip" type="button" aria-pressed={match} onClick={() => setMatch((value) => !value)}>
                    بیلرسوت زارا
                  </button>
                ) : null}
                <button className="chip" type="button" onClick={styleForMe}>
                  ست کن برام
                </button>
              </div>
            ) : null}

            {scene === 'rack' ? (
              <button className="cta" type="button" onClick={openStyle}>
                پرو روی مدل کودک
              </button>
            ) : null}

            {scene === 'focus' ? (
              <div className="cta-row">
                <button className="cta" type="button" onClick={openStyle}>
                  پرو روی مدل کودک
                </button>
                <button className="cta secondary" type="button" onClick={addCurrent}>
                  افزودن به سبد
                </button>
              </div>
            ) : null}

            {scene === 'style' ? (
              <button className="cta" type="button" onClick={addOutfit}>
                افزودن ست به سبد خرید
              </button>
            ) : null}
          </section>
        ) : null}
      </div>

      <AnimatePresence>
        {cartOpen ? (
          <>
            <motion.button
              className="overlay"
              type="button"
              aria-label="بستن سبد"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
            />
            <motion.aside
              className="cart-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            >
              <div className="grab" />
              <h2>سبد خرید</h2>
              {cart.length === 0 ? <p className="subtitle">سبد هنوز خالی است.</p> : null}
              {cart.map((item) => {
                const product = productById(item.productId)
                return (
                  <div key={item.key}>
                    <div className="cart-row">
                      <img src={product.image} alt="" />
                      <div>
                        <strong>{product.title}</strong>
                        <span className="cart-meta">
                          سایز {item.size} · {colorName(product, item.color)}
                          <i className="mini-swatch" style={{ background: item.color }} aria-label={`رنگ ${colorName(product, item.color)}`} />
                        </span>
                        <span className="cart-price">{formatToman(product.price)}</span>
                      </div>
                      <div className="qty">
                        <button
                          type="button"
                          aria-label="کم کردن"
                          onClick={() =>
                            setCart((current) =>
                              current
                                .map((row) => (row.key === item.key ? { ...row, qty: row.qty - 1 } : row))
                                .filter((row) => row.qty > 0),
                            )
                          }
                        >
                          −
                        </button>
                        <span>{toFaDigits(item.qty)}</span>
                        <button
                          type="button"
                          aria-label="زیاد کردن"
                          onClick={() =>
                            setCart((current) =>
                              current.map((row) => (row.key === item.key ? { ...row, qty: row.qty + 1 } : row)),
                            )
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <hr className="dash" />
                  </div>
                )
              })}
              <div className="total-row">
                <span>جمع نمونه</span>
                <span>{formatToman(shownCartTotal)}</span>
              </div>
              <p className="subtitle">قیمت‌ها نمونه‌اند و مبلغ نهایی در گفتگو مشخص می‌شود.</p>
              <button className="cta" type="button" disabled={cart.length === 0} onClick={sendOrder}>
                ارسال سفارش
              </button>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {catalogOpen ? (
          <>
            <motion.button
              className="overlay"
              type="button"
              aria-label="بستن فهرست"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCatalogOpen(false)}
            />
            <motion.aside
              className="drawer"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            >
              <div className="grab" />
              <h2>همه ۱۰ محصول</h2>
              <div className="drawer-grid">
                {PRODUCTS.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    className="drawer-card"
                    onClick={() => {
                      selectProduct(product, product.hangable ? 'rack' : 'focus')
                      setCatalogOpen(false)
                    }}
                  >
                    <img src={product.image} alt="" loading="lazy" />
                    <strong>{product.title}</strong>
                  </button>
                ))}
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  )
}

function ConfirmView({
  items,
  code,
  total,
  whatsappHref,
  onCopy,
  onBack,
}: {
  items: CartItem[]
  code: string
  total: number
  whatsappHref: string
  onCopy: () => void
  onBack: () => void
}) {
  const pieces = items.flatMap((item) => Array.from({ length: item.qty }, () => item))

  return (
    <div className="confirm">
      <motion.div
        className="bag-stage"
        initial={{ y: -280, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 170, damping: 12 }}
      >
        <ShoppingBag part="back" />
        {pieces.map((item, index) => {
          const product = productById(item.productId)
          return (
            <motion.img
              key={`${item.key}-${index}`}
              className="bag-fall"
              src={product.image}
              alt=""
              initial={{ y: -240, opacity: 0, rotate: index % 2 === 0 ? -12 : 12, scale: 0.95 }}
              animate={{
                y: 86 + (index % 3) * 5,
                x: (index - (pieces.length - 1) / 2) * 26,
                opacity: 1,
                rotate: index % 2 === 0 ? -8 : 7,
                scale: 0.72,
              }}
              transition={{ type: 'spring', stiffness: 240, damping: 12, delay: 0.38 + index * 0.18 }}
            />
          )
        })}
        <ShoppingBag part="front" />
      </motion.div>

      <motion.div
        className="success-card"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.4 }}
      >
        <div className="check">✓</div>
        <h2>سفارش آماده ارسال است</h2>
        <p>
          کد پیگیری {code}
          <br />
          {toFaDigits(pieces.length)} قلم · {formatToman(total)}
          <br />
          قیمت نمونه است. برای نهایی کردن، سفارش را در واتس‌اپ یا تلگرام بفرستید.
        </p>
        <div className="share-row">
          <a className="share wa" href={whatsappHref} target="_blank" rel="noreferrer">
            واتس‌اپ
          </a>
          <a className="share tg" href={BRAND.telegram} target="_blank" rel="noreferrer" onClick={onCopy}>
            تلگرام
          </a>
        </div>
        <button className="cta secondary" type="button" onClick={onCopy}>
          کپی متن سفارش
        </button>
        <button className="cta" type="button" onClick={onBack}>
          بازگشت به فروشگاه
        </button>
      </motion.div>
    </div>
  )
}
