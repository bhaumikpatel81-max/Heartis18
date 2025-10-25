"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import MatchCard from "@/components/matches/match-card"
import { storage } from "@/lib/storage"
import { db } from "@/lib/db"
import type { User } from "@/lib/types"

export default function ChatsPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [matches, setMatches] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initializePage = async () => {
      const user = storage.getUser()
      if (!user) {
        router.push("/login")
        return
      }

      setCurrentUser(user)

      // Load matches sorted by last message
      const userMatches = await db.matches.getForUser(user.id)
      const matchesWithUsers = await Promise.all(
        userMatches.map(async (match) => {
          const otherUserId = match.userId1 === user.id ? match.userId2 : match.userId1
          const otherUser = await db.users.get(otherUserId)
          const messages = await db.messages.getForMatch(match.id)
          const lastMessage = messages[messages.length - 1]

          return {
            ...match,
            user: otherUser,
            lastMessage: lastMessage?.content || "",
            lastMessageTime: lastMessage?.createdAt || "",
            unreadCount: match.unreadCount || 0,
          }
        }),
      )

      // Sort by last message time
      matchesWithUsers.sort((a, b) => {
        const timeA = new Date(a.lastMessageTime).getTime()
        const timeB = new Date(b.lastMessageTime).getTime()
        return timeB - timeA
      })

      setMatches(matchesWithUsers)
      setLoading(false)
    }

    initializePage()
  }, [router])

  const filteredMatches = matches.filter((match) =>
    match.user?.fullName.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading chats...</p>
        </div>
      </div>
    )
  }

  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8]">
      {/* Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-border/50 z-40 shadow-sm">
        <div className="max-w-2xl mx-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-purple-600">💬 Messages</h1>
            <button
              onClick={() => router.push("/discover")}
              className="text-purple-600 hover:text-purple-700 transition-smooth font-medium"
            >
              ← Back
            </button>
          </div>

          {/* Search */}
          <Input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border-purple-200"
          />
        </div>
      </div>

      {/* Chats List */}
      <div className="max-w-2xl mx-auto">
        {filteredMatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="text-6xl mb-4">💬</div>
            <h2 className="text-xl font-semibold text-foreground mb-2">No conversations yet</h2>
            <p className="text-muted-foreground text-center mb-8 max-w-sm">Start matching to begin conversations!</p>
            <Button
              onClick={() => router.push("/discover")}
              className="bg-purple-600 hover:bg-purple-700 text-white px-8"
            >
              Start Swiping
            </Button>
          </div>
        ) : (
          <div className="bg-white/50 rounded-2xl m-4 overflow-hidden shadow-sm">
            {filteredMatches.map((match) => (
              <MatchCard
                key={match.id}
                user={match.user}
                lastMessage={match.lastMessage}
                lastMessageTime={match.lastMessageTime}
                unreadCount={match.unreadCount}
                isOnline={match.user?.isOnline}
                onClick={() => router.push(`/chats/${match.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
