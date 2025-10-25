// Mock database layer - replace with Supabase when ready
import type { User, Match, Message, Like, Pass, Block, Report } from "./types"

// In-memory storage for development
const users = new Map<string, User>()
const matches = new Map<string, Match>()
const messages = new Map<string, Message[]>()
const likes = new Map<string, Like>()
const passes = new Map<string, Pass>()
const blocks = new Map<string, Block>()
const reports = new Map<string, Report>()

export const db = {
  // User operations
  users: {
    create: async (user: User) => {
      users.set(user.id, user)
      return user
    },
    get: async (id: string) => users.get(id) || null,
    update: async (id: string, updates: Partial<User>) => {
      const user = users.get(id)
      if (!user) return null
      const updated = { ...user, ...updates, updatedAt: new Date().toISOString() }
      users.set(id, updated)
      return updated
    },
    getByEmail: async (email: string) => {
      return Array.from(users.values()).find((u) => u.email === email) || null
    },
    getByPhone: async (phone: string) => {
      return Array.from(users.values()).find((u) => u.phone === phone) || null
    },
    list: async () => Array.from(users.values()),
  },

  // Match operations
  matches: {
    create: async (match: Match) => {
      matches.set(match.id, match)
      return match
    },
    get: async (id: string) => matches.get(id) || null,
    getByUsers: async (userId1: string, userId2: string) => {
      return (
        Array.from(matches.values()).find(
          (m) => (m.userId1 === userId1 && m.userId2 === userId2) || (m.userId1 === userId2 && m.userId2 === userId1),
        ) || null
      )
    },
    getForUser: async (userId: string) => {
      return Array.from(matches.values()).filter((m) => m.userId1 === userId || m.userId2 === userId)
    },
  },

  // Message operations
  messages: {
    create: async (message: Message) => {
      const existing = messages.get(message.matchId) || []
      existing.push(message)
      messages.set(message.matchId, existing)
      return message
    },
    getForMatch: async (matchId: string) => messages.get(matchId) || [],
    markAsRead: async (matchId: string, messageIds: string[]) => {
      const msgs = messages.get(matchId) || []
      msgs.forEach((m) => {
        if (messageIds.includes(m.id)) {
          m.readAt = new Date().toISOString()
        }
      })
      return msgs
    },
  },

  // Like operations
  likes: {
    create: async (like: Like) => {
      likes.set(like.id, like)
      return like
    },
    getByUsers: async (userId: string, likedUserId: string) => {
      return Array.from(likes.values()).find((l) => l.userId === userId && l.likedUserId === likedUserId) || null
    },
  },

  // Pass operations
  passes: {
    create: async (pass: Pass) => {
      passes.set(pass.id, pass)
      return pass
    },
    getByUsers: async (userId: string, passedUserId: string) => {
      return Array.from(passes.values()).find((p) => p.userId === userId && p.passedUserId === passedUserId) || null
    },
  },

  // Block operations
  blocks: {
    create: async (block: Block) => {
      blocks.set(block.id, block)
      return block
    },
    isBlocked: async (userId: string, blockedUserId: string) => {
      return !!Array.from(blocks.values()).find(
        (b) =>
          (b.userId === userId && b.blockedUserId === blockedUserId) ||
          (b.userId === blockedUserId && b.blockedUserId === userId),
      )
    },
  },

  // Report operations
  reports: {
    create: async (report: Report) => {
      reports.set(report.id, report)
      return report
    },
  },
}
