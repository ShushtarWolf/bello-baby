export type Category =
  | 'dress'
  | 'outerwear'
  | 'top'
  | 'romper'
  | 'bottom'
  | 'shoes'
  | 'accessory'

export type Product = {
  id: string
  brand: string
  category: Category
  title: string
  subtitle: string
  sizes: string[]
  colors: string[]
  price: number
  hangable: boolean
  image: string
  original: string
  postUrl: string
}

export type CartItem = {
  key: string
  productId: string
  size: string
  color: string
  qty: number
}

export type Scene = 'rack' | 'focus' | 'style' | 'confirm'

export type Fit = {
  width: number
  top: number
  left: number
}
