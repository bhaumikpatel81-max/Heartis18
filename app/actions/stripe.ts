"use server"

import { stripe } from "@/lib/stripe"
import { GIFTS } from "@/lib/products"

export async function startCheckoutSession(giftId: string) {
  const gift = GIFTS.find((g) => g.id === giftId)
  if (!gift) {
    throw new Error(`Gift with id "${giftId}" not found`)
  }

  const session = await stripe.checkout.sessions.create({
    ui_mode: "embedded",
    redirect_on_completion: "never",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: gift.name,
            description: gift.description,
          },
          unit_amount: gift.priceInCents,
        },
        quantity: 1,
      },
    ],
    mode: "payment",
  })

  return session.client_secret
}
