import { useState } from 'react'
import { BRAND, colorName, productById } from '../data/catalog'
import { formatToman, toFaDigits } from '../lib/format'
import type { CartItem } from '../types'

type Props = {
  items: CartItem[]
  orderCode: string
  onClose: () => void
}

export function BagConfirmModal({ items, orderCode, onClose }: Props) {
  const [copied, setCopied] = useState(false)
  const total = items.reduce((sum, item) => sum + productById(item.productId).price * item.qty, 0)

  const orderLines = items.map((item, idx) => {
    const p = productById(item.productId)
    return `${toFaDigits(idx + 1)}. ${p.title} (${p.brand}) — سایز ${item.size} — رنگ ${colorName(p, item.color)} × ${toFaDigits(item.qty)} = ${formatToman(p.price * item.qty)}`
  })

  const messageText = [
    `سلام، سفارش جدید از وب‌سایت بلو بیبی (کد ${orderCode}):`,
    ...orderLines,
    `جمع کل (قیمت نمونه): ${formatToman(total)}`,
    'لطفاً موجودی و قیمت نهایی را تایید بفرمایید.',
  ].join('\n')

  const whatsappUrl = `${BRAND.whatsapp}?text=${encodeURIComponent(messageText)}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="confirm-modal" role="dialog" aria-modal="true" aria-label="تایید سفارش">
      <div style={{ width: '100%', maxWidth: 440, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 800 }}>{BRAND.nameFa}</span>
        <button type="button" className="back-pill" onClick={onClose}>
          بازگشت به فروشگاه ×
        </button>
      </div>

      {/* Branded Bello Baby 3D-style Paper Bag with items dropping in */}
      <div className="bag-stage" aria-hidden="true">
        {items.slice(0, 4).map((item, idx) => {
          const p = productById(item.productId)
          const offset = (idx - (Math.min(items.length, 4) - 1) / 2) * 34
          return (
            <img
              key={item.key}
              className="bag-drop-item"
              src={p.image}
              alt=""
              style={{
                left: `calc(50% - 37px + ${offset}px)`,
                animationDelay: `${140 + idx * 130}ms`,
              }}
            />
          )
        })}

        <svg className="shopping-bag-svg" viewBox="0 0 220 205" fill="none">
          {/* Back handle */}
          <path
            d="M82 62 C82 28, 138 28, 138 62"
            stroke="#5C4E42"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Bag inner shadow */}
          <polygon points="36,62 184,62 174,78 46,78" fill="#D5C5B4" />
          {/* Bag front body */}
          <path
            d="M36 62 L184 62 L194 188 C194.5 194 190 198 184 198 L36 198 C30 198 25.5 194 26 188 Z"
            fill="#F9F6F1"
            stroke="#D9CEBF"
            strokeWidth="2"
          />
          {/* Side fold shading */}
          <path d="M184 62 L194 188 C194.5 194 190 198 184 198 L174 198 L170 62 Z" fill="#EAE2D6" />
          {/* Front handle */}
          <path
            d="M78 72 C78 32, 142 32, 142 72"
            stroke="#151412"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="78" cy="74" r="3.5" fill="#151412" />
          <circle cx="142" cy="74" r="3.5" fill="#151412" />
          {/* Branded typography on bag */}
          <text
            x="110"
            y="134"
            textAnchor="middle"
            fill="#151412"
            fontFamily="Vazirmatn, sans-serif"
            fontSize="20"
            fontWeight="800"
          >
            بلو بیبی
          </text>
          <text
            x="110"
            y="156"
            textAnchor="middle"
            fill="#767067"
            fontFamily="system-ui, sans-serif"
            fontSize="11"
            fontWeight="700"
            letterSpacing="2.2"
          >
            BELLO BABY
          </text>
        </svg>
      </div>

      <div className="confirm-card">
        <div className="eyebrow-index" dir="ltr">
          ORDER {orderCode}
        </div>
        <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>سفارش شما آماده ارسال است</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-soft)', lineHeight: 1.7 }}>
          {toFaDigits(items.reduce((s, i) => s + i.qty, 0))} قطعه به مجموع{' '}
          <strong>{formatToman(total)}</strong> (قیمت نمونه) در سبد بسته‌بندی شد. برای تایید موجودی و ارسال سریع، پیام آماده را در واتساپ یا تلگرام بفرستید.
        </p>

        <a
          className="pill-btn detail-cta"
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          ارسال سفارش در واتساپ (<bdi dir="ltr" className="ltr-nowrap">{BRAND.phone}</bdi>)
        </a>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <a
            className="pill-btn pill-btn-outline"
            href={BRAND.telegram}
            target="_blank"
            rel="noopener noreferrer"
          >
            تلگرام <bdi dir="ltr" className="ltr-nowrap">{BRAND.telegramHandle}</bdi>
          </a>
          <button type="button" className="pill-btn pill-btn-outline" onClick={handleCopy}>
            {copied ? '✓ کپی شد' : 'کپی متن سفارش'}
          </button>
        </div>
      </div>
    </div>
  )
}
