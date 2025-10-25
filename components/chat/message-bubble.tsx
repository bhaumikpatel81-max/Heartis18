"use client"

import Image from "next/image"
import type { Message } from "@/lib/types"

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
  showTimestamp?: boolean
}

export default function MessageBubble({ message, isOwn, showTimestamp = false }: MessageBubbleProps) {
  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}>
      <div className={`max-w-xs ${isOwn ? "order-2" : "order-1"}`}>
        {message.type === "text" && (
          <div
            className={`px-4 py-2 rounded-2xl ${
              isOwn ? "bg-primary text-primary-foreground rounded-br-none" : "bg-muted text-foreground rounded-bl-none"
            }`}
          >
            <p className="text-sm break-words">{message.content}</p>
          </div>
        )}

        {message.type === "image" && message.mediaUrl && (
          <div className="relative w-48 h-48 rounded-2xl overflow-hidden">
            <Image src={message.mediaUrl || "/placeholder.svg"} alt="Message image" fill className="object-cover" />
          </div>
        )}

        {message.type === "gif" && message.mediaUrl && (
          <div className="relative w-48 h-48 rounded-2xl overflow-hidden">
            <Image src={message.mediaUrl || "/placeholder.svg"} alt="GIF" fill className="object-cover" />
          </div>
        )}

        {message.type === "gift" && (
          <div
            className={`px-4 py-3 rounded-2xl text-center ${
              isOwn ? "bg-primary/20 text-primary rounded-br-none" : "bg-muted text-foreground rounded-bl-none"
            }`}
          >
            <p className="text-2xl mb-1">{message.giftType}</p>
            <p className="text-xs">You received a gift!</p>
          </div>
        )}

        {showTimestamp && (
          <p className={`text-xs text-muted-foreground mt-1 ${isOwn ? "text-right" : "text-left"}`}>
            {formatTime(message.createdAt)}
            {isOwn && message.readAt && " ✓✓"}
          </p>
        )}
      </div>
    </div>
  )
}
