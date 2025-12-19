export interface Review {
  id: string
  author: string
  rating: number
  comment: string
  date: string
}

export interface ProductMeta {
  title?: string
  description?: string
  keywords?: string[]
  ogImage?: string
}

export interface ProductFAQ {
  question: string
  answer: string
}

export type Product = {
  id: string
  name: string
  slug: string
  price: number
  weight: string
  image: string
  imageAlt?: string
  description?: string
  rating?: number
  reviewCount?: number
  reviews?: Review[]
  meta?: ProductMeta
  faqs?: ProductFAQ[]
  schema?: string
  inStock?: boolean
  stockQuantity?: number
}

export const products: Product[] = []
