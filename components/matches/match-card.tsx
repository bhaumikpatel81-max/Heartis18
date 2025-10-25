"use client"

import Image from "next/image"
import type { User } from "@/lib/types"

interface MatchCardProps {
  user: User
  lastMessage?: string
  lastMessageTime?: string
  unreadCount?: number
  isOnline?: boolean
  onClick: () => void
}

export default function MatchCard({
  user,
  lastMessage,
  lastMessageTime,
  unreadCount = 0,
  isOnline = false,
  onClick,
}: MatchCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-4 p-4 hover:bg-white/60 transition-smooth text-left w-full border-b border-border/50 last:border-b-0"
    >
      {/* Profile Photo */}
      <div className="relative flex-shrink-0">
        <div className="relative w-14 h-14 rounded-full overflow-hidden ring-2 ring-purple-200">
          <Image src={user.photos[0] || "/placeholder.svg"} alt={user.fullName} fill className="object-cover" />
        </div>
        {isOnline && (
          <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-md" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-foreground truncate">{user.fullName}</h3>
          {unreadCount > 0 && (
            <span className="ml-2 w-6 h-6 bg-purple-500 text-white text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground truncate">{lastMessage || "No messages yet"}</p>
        {lastMessageTime && <p className="text-xs text-muted-foreground mt-1">{lastMessageTime}</p>}
      </div>

      {/* Chevron */}
      <div className="text-muted-foreground">→</div>
    </button>
  )
}
