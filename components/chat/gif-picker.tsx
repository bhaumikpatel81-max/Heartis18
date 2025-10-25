"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface GifPickerProps {
  isOpen: boolean
  onClose: () => void
  onSelectGif: (gifUrl: string) => void
}

const GIF_CATEGORIES = {
  romantic: [
    "https://media.giphy.com/media/l0HlDy9x8FZo0XO1i/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/l0HlNaQ9sBZfYrD6w/giphy.gif",
  ],
  flirty: [
    "https://media.giphy.com/media/l0HlQaQ9sBZfYrD6w/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/l0HlDy9x8FZo0XO1i/giphy.gif",
  ],
  funny: [
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/l0HlQaQ9sBZfYrD6w/giphy.gif",
    "https://media.giphy.com/media/l0HlDy9x8FZo0XO1i/giphy.gif",
  ],
  reactions: [
    "https://media.giphy.com/media/l0HlQaQ9sBZfYrD6w/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/l0HlDy9x8FZo0XO1i/giphy.gif",
  ],
}

export default function GifPicker({ isOpen, onClose, onSelectGif }: GifPickerProps) {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof GIF_CATEGORIES>("romantic")
  const [searchQuery, setSearchQuery] = useState("")

  if (!isOpen) return null

  const gifs = GIF_CATEGORIES[selectedCategory]

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center md:justify-center">
      <div className="bg-background w-full md:max-w-md rounded-t-2xl md:rounded-2xl p-4 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Send a GIF</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-smooth">
            ✕
          </button>
        </div>

        {/* Search */}
        <Input
          type="text"
          placeholder="Search GIFs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full mb-4"
        />

        {/* Categories */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {Object.keys(GIF_CATEGORIES).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category as any)}
              className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-smooth ${
                selectedCategory === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* GIF Grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {gifs.map((gif, index) => (
            <button
              key={index}
              onClick={() => {
                onSelectGif(gif)
                onClose()
              }}
              className="relative w-full aspect-square rounded-lg overflow-hidden hover:opacity-80 transition-smooth"
            >
              <Image src={gif || "/placeholder.svg"} alt={`GIF ${index}`} fill className="object-cover" />
            </button>
          ))}
        </div>

        <Button variant="outline" onClick={onClose} className="w-full bg-transparent">
          Close
        </Button>
      </div>
    </div>
  )
}
