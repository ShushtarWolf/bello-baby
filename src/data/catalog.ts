import type { Fit, Product } from '../types'

export const BRAND = {
  name: 'Bello Baby',
  nameFa: 'بلو بیبی',
  handle: '@bello.baby',
  phone: '09389004455',
  whatsapp: 'https://wa.me/989389004455',
  telegram: 'https://t.me/Bello_Babay',
  instagram: 'https://www.instagram.com/bello.baby/',
  bio: 'لباس کودک با کیفیت و طراحی منحصر به فرد، ارسال سریع به تمام ایران',
}

export const PRODUCTS: Product[] = [
  {
    id: 'bello-01',
    brand: 'U.S. Polo Assn.',
    category: 'dress',
    title: 'پیراهن صورتی طرح نخل یو اس پولو',
    subtitle: 'دخترانه، بدون آستین، اورجینال با ارسال سریع',
    sizes: ['۴-۵ سال'],
    colors: ['#E47890', '#F4F4F4'],
    price: 2150000,
    hangable: true,
    image: `${import.meta.env.BASE_URL}products/bello-01.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-01.jpg`,
    postUrl: 'https://www.instagram.com/p/CSd20cCi0_d/',
  },
  {
    id: 'bello-02',
    brand: 'U.S. Polo Assn.',
    category: 'dress',
    title: 'پیراهن پولو نارنجی یو اس پولو',
    subtitle: 'یقه‌دار آستین کوتاه، اورجینال با ارسال سریع',
    sizes: ['۳ سال', '۴ سال', '۵ سال', '۶ سال', '۷ سال', '۸ سال', '۹ سال'],
    colors: ['#E6624E', '#1F2A44'],
    price: 2450000,
    hangable: true,
    image: `${import.meta.env.BASE_URL}products/bello-02.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-02.jpg`,
    postUrl: 'https://www.instagram.com/p/Cdwwx4AIE5Z/',
  },
  {
    id: 'bello-03',
    brand: 'U.S. Polo Assn.',
    category: 'outerwear',
    title: 'ژاکت بافت دکمه‌دار سرمه‌ای یو اس پولو',
    subtitle: 'بافت گرم با لوگوی گلدوزی، اورجینال با ارسال سریع',
    sizes: ['۵-۶ سال'],
    colors: ['#0C121E'],
    price: 3250000,
    hangable: true,
    image: `${import.meta.env.BASE_URL}products/bello-03.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-03.jpg`,
    postUrl: 'https://www.instagram.com/p/CUA3yFVIiZL/',
  },
  {
    id: 'bello-04',
    brand: 'H&M',
    category: 'outerwear',
    title: 'کاپشن پفی کلاه‌دار طرح اسنوپی اچ اند ام',
    subtitle: 'پافر زمستانی طرح اسنوپی، اورجینال با ارسال سریع',
    sizes: ['۴ ماه', '۶ ماه', '۹ ماه', '۱۲ ماه', '۱۸ ماه', '۲ سال', '۳ سال'],
    colors: ['#A87858', '#F2F2F2'],
    price: 3450000,
    hangable: true,
    image: `${import.meta.env.BASE_URL}products/bello-04.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-04.jpg`,
    postUrl: 'https://www.instagram.com/p/CVZ4VNoo9Of/',
  },
  {
    id: 'bello-05',
    brand: 'U.S. Polo Assn.',
    category: 'top',
    title: 'سویشرت یقه‌دار سرمه‌ای یو اس پولو',
    subtitle: 'یقه پولو زرشکی، اورجینال با ارسال سریع',
    sizes: ['۳ سال', '۴ سال', '۵ سال', '۶ سال', '۷ سال', '۸ سال', '۹ سال', '۱۰ سال', '۱۱ سال', '۱۲ سال'],
    colors: ['#1E2238', '#6A2F33'],
    price: 2850000,
    hangable: true,
    image: `${import.meta.env.BASE_URL}products/bello-05.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-05.jpg`,
    postUrl: 'https://www.instagram.com/p/CWGDqdLoLt7/',
  },
  {
    id: 'bello-06',
    brand: 'U.S. Polo Assn.',
    category: 'top',
    title: 'پولوشرت رنگی یو اس پولو',
    subtitle: 'آستین و یقه رنگی، اورجینال با ارسال سریع',
    sizes: ['۳ سال', '۴ سال', '۵ سال', '۶ سال', '۷ سال', '۸ سال'],
    colors: ['#2C3454', '#3E9A62', '#DD373B'],
    price: 1950000,
    hangable: true,
    image: `${import.meta.env.BASE_URL}products/bello-06.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-06.jpg`,
    postUrl: 'https://www.instagram.com/p/CwSeAu4o2Xj/',
  },
  {
    id: 'bello-07',
    brand: 'Zara',
    category: 'romper',
    title: 'سرهمی جین آستین بلند زارا',
    subtitle: 'جین نرم نوزادی، اورجینال با ارسال سریع',
    sizes: ['۹ ماه', '۱۲ ماه', '۱۸ ماه', '۲ سال', '۳ سال', '۴ سال'],
    colors: ['#7D91A9'],
    price: 2650000,
    hangable: true,
    image: `${import.meta.env.BASE_URL}products/bello-07.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-07.jpg`,
    postUrl: 'https://www.instagram.com/p/CUAYwzCICTW/',
  },
  {
    id: 'bello-08',
    brand: 'Zara',
    category: 'bottom',
    title: 'بیلرسوت شلوارکی جین روشن زارا',
    subtitle: 'پیش‌بندی جین با بند قابل تنظیم، اورجینال با ارسال سریع',
    sizes: ['۶ ماه', '۹ ماه', '۱۲ ماه', '۱۸ ماه', '۲ سال', '۳ سال', '۴ سال'],
    colors: ['#A8B8C8'],
    price: 2350000,
    hangable: true,
    image: `${import.meta.env.BASE_URL}products/bello-08.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-08.jpg`,
    postUrl: 'https://www.instagram.com/p/CdsmCCmO56Z/',
  },
  {
    id: 'bello-09',
    brand: 'Benetton',
    category: 'shoes',
    title: 'کفش کتانی سفید چسبی بنتون',
    subtitle: 'چسب‌های رنگی، اورجینال با ارسال سریع',
    sizes: ['۲۱', '۲۲', '۲۳', '۲۴', '۲۵', '۲۶', '۲۷'],
    colors: ['#F2F2F2', '#2F5FA8', '#CF4842'],
    price: 2750000,
    hangable: false,
    image: `${import.meta.env.BASE_URL}products/bello-09.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-09.jpg`,
    postUrl: 'https://www.instagram.com/p/CS1h170C743/',
  },
  {
    id: 'bello-10',
    brand: 'Bello Baby',
    category: 'accessory',
    title: 'کوله‌پشتی زنبوری کودک',
    subtitle: 'مناسب سن ۱ تا ۴ سال، ارسال سریع به سراسر ایران',
    sizes: ['تک‌سایز (مناسب ۱ تا ۴ سال)'],
    colors: ['#E4C854', '#202022', '#E08A3C'],
    price: 1450000,
    hangable: false,
    image: `${import.meta.env.BASE_URL}products/bello-10.webp`,
    original: `${import.meta.env.BASE_URL}originals/bello-10.jpg`,
    postUrl: 'https://www.instagram.com/p/CV8U5mbInRs/',
  },
]

export const HANGABLE = PRODUCTS.filter((product) => product.hangable)

export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((product) => [product.id, product])) as Record<
  string,
  Product
>

/** Shoulder drop so each cutout sits naturally on the wooden baby hanger. */
export const HANGER_DROP: Record<string, number> = {
  'bello-01': 28,
  'bello-02': 26,
  'bello-03': 24,
  'bello-04': 30,
  'bello-05': 26,
  'bello-06': 24,
  'bello-07': 30,
  'bello-08': 32,
}

/** Placement of each cutout on the baby model, in percent of the baby frame. */
export const BABY_FIT: Record<string, Fit> = {
  'bello-01': { width: 72, top: 32.4, left: 50 },
  'bello-02': { width: 80, top: 32.0, left: 50 },
  'bello-03': { width: 64, top: 32.6, left: 50 },
  'bello-04': { width: 80, top: 20.5, left: 50 },
  'bello-05': { width: 70, top: 32.4, left: 50 },
  'bello-06': { width: 86, top: 32.6, left: 50 },
  'bello-07': { width: 74, top: 32.8, left: 50 },
  'bello-08': { width: 54, top: 36.8, left: 50 },
  'bello-09': { width: 24, top: 88.5, left: 50 },
  'bello-10': { width: 28, top: 56, left: 82 },
}

const COLOR_NAMES: Record<string, string> = {
  '#E47890': 'صورتی',
  '#F4F4F4': 'سفید',
  '#E6624E': 'نارنجی',
  '#1F2A44': 'سرمه‌ای',
  '#0C121E': 'سرمه‌ای',
  '#A87858': 'قهوه‌ای',
  '#F2F2F2': 'سفید',
  '#1E2238': 'سرمه‌ای',
  '#6A2F33': 'زرشکی',
  '#2C3454': 'سرمه‌ای',
  '#3E9A62': 'سبز',
  '#DD373B': 'قرمز',
  '#7D91A9': 'آبی جین',
  '#A8B8C8': 'آبی روشن',
  '#2F5FA8': 'آبی',
  '#CF4842': 'قرمز',
  '#E4C854': 'زرد',
  '#202022': 'مشکی',
  '#E08A3C': 'نارنجی',
}

export function colorName(product: Product, color: string): string {
  return COLOR_NAMES[color] ?? COLOR_NAMES[product.colors[0]] ?? 'انتخابی'
}

export function productById(id: string): Product {
  const product = PRODUCT_BY_ID[id]
  if (!product) throw new Error(`Unknown product ${id}`)
  return product
}
