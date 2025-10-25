"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { GIFTS, GIFT_CATEGORIES } from "@/lib/gifts"

interface GiftPickerProps {
  isOpen: boolean
  onClose: () => void
  onSelectGift: (giftId: string) => void
  onProceedToPayment: (giftId: string) => void
}

export default function GiftPicker({ isOpen, onClose, onSelectGift, onProceedToPayment }: GiftPickerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedGift, setSelectedGift] = useState<string | null>(null)

  if (!isOpen) return null

  const filteredGifts = selectedCategory ? GIFTS.filter((g) => g.category === selectedCategory) : GIFTS

  const gift = GIFTS.find((g) => g.id === selectedGift)

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center md:justify-center">
      <div className="bg-background w-full md:max-w-md rounded-t-2xl md:rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Send a Gift</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-smooth">
            ✕
          </button>
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-smooth ${
              selectedCategory === null
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground hover:bg-muted/80"
            }`}
          >
            All
          </button>
          {Object.entries(GIFT_CATEGORIES).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key)}
              className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-smooth ${
                selectedCategory === key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Gift Grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {filteredGifts.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGift(g.id)}
              className={`p-4 rounded-lg border-2 transition-smooth ${
                selectedGift === g.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
              }`}
            >
              <div className="text-3xl mb-2">{g.emoji}</div>
              <p className="text-xs font-semibold text-foreground">{g.name}</p>
              <p className="text-xs text-primary font-bold">${g.price.toFixed(2)}</p>
            </button>
          ))}
        </div>

        {/* Selected Gift Details */}
        {gift && (
          <div className="p-4 bg-muted rounded-lg mb-6">
            <div className="text-center mb-3">
              <div className="text-5xl mb-2">{gift.emoji}</div>
              <h3 className="font-semibold text-foreground">{gift.name}</h3>
              <p className="text-sm text-muted-foreground">{gift.description}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">${gift.price.toFixed(2)}</p>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (selectedGift) {
                onProceedToPayment(selectedGift)
              }
            }}
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            disabled={!selectedGift}
          >
            Send Gift
          </Button>
        </div>
      </div>
    </div>
  )
}
