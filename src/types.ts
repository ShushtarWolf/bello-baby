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
  shortTitle: string
  colorLabel: string
  subtitle: string
  material: string
  fit: string
  sizes: string[]
  colors: string[]
  price: number
  hangable: boolean
  image: string
  rackImage?: string
  wearImage?: string
  wearMatchImage?: string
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
