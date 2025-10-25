"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { storage } from "@/lib/storage"
import { db } from "@/lib/db"
import type { User } from "@/lib/types"

export default function ProfileViewPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.userId as string

  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [viewedUser, setViewedUser] = useState<User | null>(null)
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isMatched, setIsMatched] = useState(false)

  useEffect(() => {
    const initializePage = async () => {
      const user = storage.getUser()
      if (!user) {
        router.push("/login")
        return
      }

      setCurrentUser(user)

      // Load viewed user
      const viewed = await db.users.get(userId)
      if (!viewed) {
        router.push("/discover")
        return
      }

      setViewedUser(viewed)

      // Check if matched
      const match = await db.matches.getByUsers(user.id, userId)
      setIsMatched(!!match)

      setLoading(false)
    }

    initializePage()
  }, [userId, router])

  const handleLike = async () => {
    if (!currentUser || !viewedUser) return

    const like = {
      id: `like_${Date.now()}`,
      userId: currentUser.id,
      likedUserId: viewedUser.id,
      superLike: false,
      createdAt: new Date().toISOString(),
    }

    await db.likes.create(like)

    // Check for mutual like
    const mutualLike = await db.likes.getByUsers(viewedUser.id, currentUser.id)
    if (mutualLike) {
      const match = {
        id: `match_${Date.now()}`,
        userId1: currentUser.id,
        userId2: viewedUser.id,
        createdAt: new Date().toISOString(),
        unreadCount: 0,
      }
      await db.matches.create(match)
      setIsMatched(true)
    }

    router.push("/discover")
  }

  const handlePass = async () => {
    if (!currentUser || !viewedUser) return

    const pass = {
      id: `pass_${Date.now()}`,
      userId: currentUser.id,
      passedUserId: viewedUser.id,
      createdAt: new Date().toISOString(),
    }

    await db.passes.create(pass)
    router.push("/discover")
  }

  const handleReport = () => {
    // TODO: Implement report modal
    alert("Report functionality coming soon")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!currentUser || !viewedUser) return null

  const currentPhoto = viewedUser.photos[currentPhotoIndex] || "/placeholder.svg"
  const age = new Date().getFullYear() - new Date(viewedUser.dateOfBirth).getFullYear()

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8]">
      {/* Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-sm border-b border-border z-40">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => router.back()} className="text-primary hover:text-primary/80 transition-smooth">
            ←
          </button>
          <h1 className="text-lg font-semibold text-foreground">Profile</h1>
          <button onClick={handleReport} className="text-muted-foreground hover:text-foreground transition-smooth">
            ⋮
          </button>
        </div>
      </div>

      {/* Photo Carousel */}
      <div className="max-w-2xl mx-auto">
        <div className="relative w-full aspect-[3/4] bg-muted rounded-2xl overflow-hidden mx-4 mt-4">
          <Image src={currentPhoto || "/placeholder.svg"} alt={viewedUser.fullName} fill className="object-cover" />

          {/* Photo Navigation */}
          {viewedUser.photos.length > 1 && (
            <>
              <button
                onClick={() => setCurrentPhotoIndex(Math.max(0, currentPhotoIndex - 1))}
                disabled={currentPhotoIndex === 0}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-smooth disabled:opacity-50"
              >
                ←
              </button>
              <button
                onClick={() => setCurrentPhotoIndex(Math.min(viewedUser.photos.length - 1, currentPhotoIndex + 1))}
                disabled={currentPhotoIndex === viewedUser.photos.length - 1}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-smooth disabled:opacity-50"
              >
                →
              </button>
            </>
          )}

          {/* Photo Dots */}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1 px-4">
            {viewedUser.photos.map((_, index) => (
              <div
                key={index}
                className={`h-1 flex-1 rounded-full transition-all ${
                  index === currentPhotoIndex ? "bg-white" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Info Section */}
        <div className="px-4 py-6 space-y-6">
          {/* Name and Age */}
          <div>
            <h2 className="text-3xl font-bold text-foreground">
              {viewedUser.fullName}, {age}
            </h2>
            <p className="text-muted-foreground">{viewedUser.location.city}</p>
            {viewedUser.photoVerified && <p className="text-xs text-success">✓ Verified</p>}
          </div>

          {/* Bio */}
          {viewedUser.bio && (
            <div>
              <h3 className="font-semibold text-foreground mb-2">About</h3>
              <p className="text-muted-foreground">{viewedUser.bio}</p>
            </div>
          )}

          {/* Basic Info */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Basic Info</h3>
            <div className="grid grid-cols-2 gap-4">
              {viewedUser.height && (
                <div className="p-3 bg-white rounded-lg">
                  <p className="text-xs text-muted-foreground">Height</p>
                  <p className="font-semibold text-foreground">{viewedUser.height}</p>
                </div>
              )}
              {viewedUser.education && (
                <div className="p-3 bg-white rounded-lg">
                  <p className="text-xs text-muted-foreground">Education</p>
                  <p className="font-semibold text-foreground">{viewedUser.education}</p>
                </div>
              )}
              {viewedUser.occupation && (
                <div className="p-3 bg-white rounded-lg">
                  <p className="text-xs text-muted-foreground">Occupation</p>
                  <p className="font-semibold text-foreground">{viewedUser.occupation}</p>
                </div>
              )}
              {viewedUser.relationshipGoal && (
                <div className="p-3 bg-white rounded-lg">
                  <p className="text-xs text-muted-foreground">Looking for</p>
                  <p className="font-semibold text-foreground capitalize">{viewedUser.relationshipGoal}</p>
                </div>
              )}
            </div>
          </div>

          {/* Lifestyle */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Lifestyle</h3>
            <div className="flex flex-wrap gap-2">
              {viewedUser.drinking && (
                <div className="px-3 py-1 bg-white rounded-full text-sm">
                  <span className="text-muted-foreground">Drinking:</span> {viewedUser.drinking}
                </div>
              )}
              {viewedUser.smoking && (
                <div className="px-3 py-1 bg-white rounded-full text-sm">
                  <span className="text-muted-foreground">Smoking:</span> {viewedUser.smoking}
                </div>
              )}
              {viewedUser.exercise && (
                <div className="px-3 py-1 bg-white rounded-full text-sm">
                  <span className="text-muted-foreground">Exercise:</span> {viewedUser.exercise}
                </div>
              )}
            </div>
          </div>

          {/* Interests */}
          {viewedUser.interests.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-3">Interests</h3>
              <div className="flex flex-wrap gap-2">
                {viewedUser.interests.map((interest) => (
                  <div key={interest} className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium">
                    {interest}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handlePass}
              variant="outline"
              className="flex-1 bg-transparent border-destructive text-destructive hover:bg-destructive/10"
            >
              Pass
            </Button>
            {isMatched ? (
              <Button
                onClick={() => router.push("/chats")}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Message
              </Button>
            ) : (
              <Button onClick={handleLike} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">
                Like
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
