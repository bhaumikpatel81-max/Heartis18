"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import type { User } from "@/lib/types"

interface ProfileCardProps {
  user: User
  onSwipeLeft: () => void
  onSwipeRight: () => void
  onSuperLike: () => void
  onViewProfile: () => void
}

export default function ProfileCard({ user, onSwipeLeft, onSwipeRight, onSuperLike, onViewProfile }: ProfileCardProps) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    setTouchEnd(e.changedTouches[0].clientX)
    handleSwipe()
  }

  const handleSwipe = () => {
    if (!touchStart || !touchEnd) return

    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe) {
      onSwipeLeft()
    } else if (isRightSwipe) {
      onSwipeRight()
    }
  }

  const nextPhoto = () => {
    if (currentPhotoIndex < user.photos.length - 1) {
      setCurrentPhotoIndex(currentPhotoIndex + 1)
    }
  }

  const prevPhoto = () => {
    if (currentPhotoIndex > 0) {
      setCurrentPhotoIndex(currentPhotoIndex - 1)
    }
  }

  const currentPhoto = user.photos[currentPhotoIndex] || "/abstract-profile.png"

  return (
    <div
      className="relative w-full max-w-sm mx-auto aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl cursor-grab active:cursor-grabbing bg-muted"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Photo */}
      <Image src={currentPhoto || "/placeholder.svg"} alt={user.fullName} fill className="object-cover" priority />

      {/* Photo Navigation Dots */}
      <div className="absolute top-4 left-0 right-0 flex justify-center gap-1 px-4">
        {user.photos.map((_, index) => (
          <div
            key={index}
            className={`h-1 flex-1 rounded-full transition-all ${
              index === currentPhotoIndex ? "bg-white" : "bg-white/50"
            }`}
          />
        ))}
      </div>

      {/* Photo Counter */}
      <div className="absolute top-4 right-4 bg-black/50 text-white text-xs font-semibold px-2 py-1 rounded-full">
        {currentPhotoIndex + 1} / {user.photos.length}
      </div>

      {/* Photo Navigation Arrows */}
      {user.photos.length > 1 && (
        <>
          {currentPhotoIndex > 0 && (
            <button
              onClick={prevPhoto}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-smooth"
            >
              ←
            </button>
          )}
          {currentPhotoIndex < user.photos.length - 1 && (
            <button
              onClick={nextPhoto}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-smooth"
            >
              →
            </button>
          )}
        </>
      )}

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

      {/* Info Section */}
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <div className="mb-3">
          <h2 className="text-2xl font-bold">
            {user.fullName}, {new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear()}
          </h2>
          <p className="text-sm text-white/80">{user.location.city}</p>
        </div>

        {/* Bio Preview */}
        {user.bio && <p className="text-sm text-white/90 line-clamp-2 mb-3">{user.bio}</p>}

        {/* Occupation Badge */}
        {user.occupation && (
          <div className="inline-block bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs mb-3">
            {user.occupation}
          </div>
        )}

        {/* Common Interests */}
        {user.interests.length > 0 && (
          <p className="text-xs text-white/80">
            {user.interests.slice(0, 3).join(", ")}
            {user.interests.length > 3 && `...`}
          </p>
        )}
      </div>

      {/* Info Button */}
      <button
        onClick={onViewProfile}
        className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-smooth text-white text-lg"
      >
        ℹ️
      </button>
    </div>
  )
}
