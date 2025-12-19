import { Timestamp } from "firebase/firestore"

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  featuredImage: string
  category: "Health & Nutrition" | "Recipes" | "Tips & Guides" | "News & Updates"
  author: string
  readTime: number
  tags: string[]
  published: boolean
  publishedAt: Timestamp | null
  updatedAt: Timestamp
}

export const BLOG_CATEGORIES = [
  "Health & Nutrition",
  "Recipes",
  "Tips & Guides",
  "News & Updates",
] as const

export type BlogCategory = typeof BLOG_CATEGORIES[number]
