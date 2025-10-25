"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import ProfileCard from "@/components/discover/profile-card"
import ActionButtons from "@/components/discover/action-buttons"
import FilterModal from "@/components/discover/filter-modal"
import MatchAnimation from "@/components/discover/match-animation"
import { storage } from "@/lib/storage"
import { db } from "@/lib/db"
import type { User } from "@/lib/types"
import Image from "next/image"

export default function DiscoverPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [profiles, setProfiles] = useState<User[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [filterOpen, setFilterOpen] = useState(false)
  const [matchAnimation, setMatchAnimation] = useState<{ user1: User; user2: User } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initializePage = async () => {
      const user = storage.getUser()
      if (!user) {
        router.push("/login")
        return
      }

      setCurrentUser(user)

      // Load profiles
      const allUsers = await db.users.list()
      const filteredProfiles = allUsers.filter((u) => u.id !== user.id && u.profileComplete >= 50)

      const passesPromises = filteredProfiles.map((u) => db.passes.getByUsers(user.id, u.id))
      const likesPromises = filteredProfiles.map((u) => db.likes.getByUsers(user.id, u.id))

      const [passesResults, likesResults] = await Promise.all([Promise.all(passesPromises), Promise.all(likesPromises)])

      const filteredProfilesWithoutPassesOrLikes = filteredProfiles.filter(
        (u, index) => !passesResults[index] && !likesResults[index],
      )

      setProfiles(filteredProfilesWithoutPassesOrLikes)
      setLoading(false)
    }

    initializePage()
  }, [router])

  const handleSwipeLeft = async () => {
    if (!currentUser || !profiles[currentIndex]) return

    const pass = {
      id: `pass_${Date.now()}`,
      userId: currentUser.id,
      passedUserId: profiles[currentIndex].id,
      createdAt: new Date().toISOString(),
    }

    await db.passes.create(pass)
    setCurrentIndex(currentIndex + 1)
  }

  const handleSwipeRight = async () => {
    if (!currentUser || !profiles[currentIndex]) return

    const like = {
      id: `like_${Date.now()}`,
      userId: currentUser.id,
      likedUserId: profiles[currentIndex].id,
      superLike: false,
      createdAt: new Date().toISOString(),
    }

    await db.likes.create(like)

    // Check for mutual like
    const mutualLike = await db.likes.getByUsers(profiles[currentIndex].id, currentUser.id)
    if (mutualLike) {
      // Create match
      const match = {
        id: `match_${Date.now()}`,
        userId1: currentUser.id,
        userId2: profiles[currentIndex].id,
        createdAt: new Date().toISOString(),
        unreadCount: 0,
      }
      await db.matches.create(match)
      setMatchAnimation({ user1: currentUser, user2: profiles[currentIndex] })
    }

    setCurrentIndex(currentIndex + 1)
  }

  const handleSuperLike = async () => {
    if (!currentUser || !profiles[currentIndex]) return

    const like = {
      id: `like_${Date.now()}`,
      userId: currentUser.id,
      likedUserId: profiles[currentIndex].id,
      superLike: true,
      createdAt: new Date().toISOString(),
    }

    await db.likes.create(like)

    // Check for mutual like
    const mutualLike = await db.likes.getByUsers(profiles[currentIndex].id, currentUser.id)
    if (mutualLike) {
      const match = {
        id: `match_${Date.now()}`,
        userId1: currentUser.id,
        userId2: profiles[currentIndex].id,
        createdAt: new Date().toISOString(),
        unreadCount: 0,
      }
      await db.matches.create(match)
      setMatchAnimation({ user1: currentUser, user2: profiles[currentIndex] })
    }

    setCurrentIndex(currentIndex + 1)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading profiles...</p>
        </div>
      </div>
    )
  }

  if (!currentUser) return null

  if (currentIndex >= profiles.length) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <div className="text-6xl mb-4">💔</div>
          <h2 className="text-2xl font-bold text-foreground mb-2">No more profiles</h2>
          <p className="text-muted-foreground mb-6">Try expanding your distance or adjusting filters</p>
          <Button
            onClick={() => setFilterOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Adjust Filters
          </Button>
        </div>
      </div>
    )
  }

  const currentProfile = profiles[currentIndex]

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center overflow-hidden">
              <Image
                src="/heartis-logo.png"
                alt="Heartis Logo"
                width={48}
                height={48}
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-2xl font-bold text-[#9370DB]" style={{ fontFamily: "Harlow Solid, serif" }}>
              Heartis
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilterOpen(true)}
              className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:shadow-lg transition-smooth"
            >
              🔍
            </button>
            <button
              onClick={() => router.push("/matches")}
              className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:shadow-lg transition-smooth relative"
            >
              🔔
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </button>
          </div>
        </div>

        {/* Profile Card */}
        <div className="mb-8">
          <ProfileCard
            user={currentProfile}
            onSwipeLeft={handleSwipeLeft}
            onSwipeRight={handleSwipeRight}
            onSuperLike={handleSuperLike}
            onViewProfile={() => router.push(`/profile/${currentProfile.id}`)}
          />
        </div>

        {/* Action Buttons */}
        <ActionButtons onPass={handleSwipeLeft} onLike={handleSwipeRight} onSuperLike={handleSuperLike} />
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={(filters) => {
          console.log("[v0] Filters applied:", filters)
        }}
      />

      {/* Match Animation */}
      {matchAnimation && (
        <MatchAnimation
          user1={matchAnimation.user1}
          user2={matchAnimation.user2}
          onClose={() => setMatchAnimation(null)}
          onMessage={() => {
            setMatchAnimation(null)
            router.push("/chats")
          }}
        />
      )}
    </div>
  )
}
