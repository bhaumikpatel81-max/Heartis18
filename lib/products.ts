export interface Product {
  id: string
  name: string
  description: string
  priceInCents: number
  emoji: string
}

export const GIFTS: Product[] = [
  {
    id: "rose",
    name: "Rose",
    description: "A beautiful red rose",
    priceInCents: 99, // $0.99
    emoji: "🌹",
  },
  {
    id: "heart",
    name: "Heart",
    description: "A red heart",
    priceInCents: 99,
    emoji: "❤️",
  },
  {
    id: "kiss",
    name: "Kiss",
    description: "A kiss emoji",
    priceInCents: 199, // $1.99
    emoji: "💋",
  },
  {
    id: "fire",
    name: "Fire",
    description: "You are hot!",
    priceInCents: 199,
    emoji: "🔥",
  },
  {
    id: "diamond",
    name: "Diamond",
    description: "A precious diamond",
    priceInCents: 499, // $4.99
    emoji: "💎",
  },
  {
    id: "champagne",
    name: "Champagne",
    description: "Celebrate together",
    priceInCents: 499,
    emoji: "🍾",
  },
  {
    id: "sunset",
    name: "Sunset",
    description: "Beautiful sunset",
    priceInCents: 299, // $2.99
    emoji: "🌅",
  },
  {
    id: "star",
    name: "Star",
    description: "You are a star",
    priceInCents: 299,
    emoji: "⭐",
  },
]
