"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import MessageBubble from "@/components/chat/message-bubble"
import GifPicker from "@/components/chat/gif-picker"
import GiftButton from "@/components/chat/gift-button"
import { storage } from "@/lib/storage"
import { db } from "@/lib/db"
import type { User, Message } from "@/lib/types"

export default function ChatPage() {
  const router = useRouter()
  const params = useParams()
  const matchId = params.matchId as string

  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [otherUser, setOtherUser] = useState<User | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [messageInput, setMessageInput] = useState("")
  const [gifPickerOpen, setGifPickerOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const initializeChat = async () => {
      const user = storage.getUser()
      if (!user) {
        router.push("/login")
        return
      }

      setCurrentUser(user)

      // Load match and other user
      const match = await db.matches.get(matchId)
      if (!match) {
        router.push("/chats")
        return
      }

      const otherUserId = match.userId1 === user.id ? match.userId2 : match.userId1
      const other = await db.users.get(otherUserId)
      if (!other) {
        router.push("/chats")
        return
      }

      setOtherUser(other)

      // Load messages
      const msgs = await db.messages.getForMatch(matchId)
      setMessages(msgs)
      setLoading(false)

      // Scroll to bottom
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100)
    }

    initializeChat()
  }, [matchId, router])

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !currentUser || !otherUser) return

    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      matchId,
      senderId: currentUser.id,
      content: messageInput,
      type: "text",
      createdAt: new Date().toISOString(),
    }

    await db.messages.create(newMessage)
    setMessages([...messages, newMessage])
    setMessageInput("")
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleSendGif = async (gifUrl: string) => {
    if (!currentUser || !otherUser) return

    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      matchId,
      senderId: currentUser.id,
      content: "Sent a GIF",
      type: "gif",
      mediaUrl: gifUrl,
      createdAt: new Date().toISOString(),
    }

    await db.messages.create(newMessage)
    setMessages([...messages, newMessage])
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleGiftSent = (giftId: string) => {
    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      matchId,
      senderId: currentUser?.id || "",
      content: `Sent a ${giftId} gift!`,
      type: "gift",
      giftType: giftId,
      createdAt: new Date().toISOString(),
    }
    setMessages([...messages, newMessage])
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading chat...</p>
        </div>
      </div>
    )
  }

  if (!currentUser || !otherUser) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex flex-col">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-md border-b border-border/50 sticky top-0 z-40 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/chats")}
              className="text-purple-600 hover:text-purple-700 transition-smooth font-bold text-lg"
            >
              ←
            </button>
            <div>
              <h2 className="font-semibold text-foreground">{otherUser.fullName}</h2>
              <p className="text-xs text-muted-foreground">
                {otherUser.isOnline ? "🟢 Active now" : "⚫ Active 2h ago"}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="w-9 h-9 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-600 flex items-center justify-center transition-smooth">
              📞
            </button>
            <button className="w-9 h-9 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-600 flex items-center justify-center transition-smooth">
              ⋮
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 max-w-2xl mx-auto w-full space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-5xl mb-4">💬</div>
            <p className="text-muted-foreground font-medium">Start the conversation!</p>
            <p className="text-sm text-muted-foreground mt-2">Say hello to {otherUser.fullName}</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.senderId === currentUser.id}
              showTimestamp={true}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white/90 backdrop-blur-md border-t border-border/50 sticky bottom-0">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex gap-2 items-end">
            {/* Attachment Button */}
            <button className="w-10 h-10 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-600 flex items-center justify-center transition-smooth flex-shrink-0 font-bold">
              +
            </button>

            {/* GIF Button */}
            <button
              onClick={() => setGifPickerOpen(true)}
              className="w-10 h-10 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-600 flex items-center justify-center transition-smooth flex-shrink-0 text-xs font-bold"
            >
              GIF
            </button>

            <GiftButton recipientId={otherUser.id} recipientName={otherUser.fullName} onGiftSent={handleGiftSent} />

            {/* Message Input */}
            <Input
              type="text"
              placeholder="Type a message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1 bg-white border-purple-200"
            />

            {/* Send Button */}
            <button
              onClick={handleSendMessage}
              disabled={!messageInput.trim()}
              className="w-10 h-10 rounded-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center transition-smooth disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            >
              ✈️
            </button>
          </div>
        </div>
      </div>

      {/* GIF Picker */}
      <GifPicker isOpen={gifPickerOpen} onClose={() => setGifPickerOpen(false)} onSelectGif={handleSendGif} />
    </div>
  )
}
