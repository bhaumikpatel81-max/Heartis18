"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import type { User } from "@/lib/types"

interface MatchAnimationProps {
  user1: User
  user2: User
  onClose: () => void
  onMessage: () => void
}

export default function MatchAnimation({ user1, user2, onClose, onMessage }: MatchAnimationProps) {
  const [showConfetti, setShowConfetti] = useState(true)

  useEffect(() => {
    // Play sound if available
    const audio = new Audio("/match-sound.mp3")
    audio.play().catch(() => {})

    const timer = setTimeout(() => setShowConfetti(false), 1000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#9370DB] to-[#D8BFD8] z-50 flex flex-col items-center justify-center p-4">
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: "-10px",
                animationDelay: `${Math.random() * 0.5}s`,
              }}
            >
              💜
            </div>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="text-center z-10">
        <h1 className="text-4xl font-bold text-white mb-8">It's a Match!</h1>

        {/* Profile Photos */}
        <div className="flex justify-center items-center gap-4 mb-8">
          <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg">
            <Image src={user1.photos[0] || "/placeholder.svg"} alt={user1.fullName} fill className="object-cover" />
          </div>

          <div className="text-3xl text-white">💜</div>

          <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg">
            <Image src={user2.photos[0] || "/placeholder.svg"} alt={user2.fullName} fill className="object-cover" />
          </div>
        </div>

        {/* Names */}
        <p className="text-xl text-white mb-8">You and {user2.fullName} liked each other!</p>

        {/* Buttons */}
        <div className="flex flex-col gap-3 max-w-xs">
          <Button onClick={onMessage} className="w-full bg-white text-primary hover:bg-white/90 font-semibold">
            Send a Message
          </Button>
          <Button
            onClick={onClose}
            variant="outline"
            className="w-full bg-transparent border-white text-white hover:bg-white/10"
          >
            Keep Swiping
          </Button>
        </div>
      </div>
    </div>
  )
}
