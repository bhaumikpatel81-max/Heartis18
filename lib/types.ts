// Core type definitions for Heartis dating app

export type Gender = "Male" | "Female" | "Non-binary" | "Prefer not to say"
export type RelationshipGoal =
  | "Long-term relationship"
  | "Short-term, open to long"
  | "New friends"
  | "Still figuring it out"
export type DrinkingHabit = "Never" | "Socially" | "Regularly" | "Prefer not to say"
export type SmokingHabit = "No" | "Yes" | "Socially" | "Prefer not to say"
export type ExerciseFrequency = "Everyday" | "Often" | "Sometimes" | "Never"

export interface User {
  id: string
  email: string
  phone: string
  fullName: string
  dateOfBirth: string
  gender: Gender
  profilePhoto?: string
  bio?: string
  location?: string
  height?: string
  education?: string
  occupation?: string
  company?: string
  interests: string[]
  relationshipGoal?: RelationshipGoal
  drinking?: DrinkingHabit
  smoking?: SmokingHabit
  exercise?: ExerciseFrequency
  lookingFor?: string
  ageRange?: { min: number; max: number }
  distance?: number
  photos?: string[]
  emailVerified: boolean
  phoneVerified: boolean
  photoVerified?: boolean
  nsfwEnabled?: boolean
  createdAt: string
  updatedAt: string
  lastActive?: string
  isOnline?: boolean
  profileComplete: number // 0-100
  isGuest?: boolean
}

export interface Match {
  id: string
  userId1: string
  userId2: string
  createdAt: string
  lastMessageAt?: string
  unreadCount: number
}

export interface Message {
  id: string
  matchId: string
  senderId: string
  content: string
  type: "text" | "image" | "video" | "gif" | "gift"
  mediaUrl?: string
  giftType?: string
  createdAt: string
  readAt?: string
}

export interface Like {
  id: string
  userId: string
  likedUserId: string
  superLike: boolean
  createdAt: string
}

export interface Pass {
  id: string
  userId: string
  passedUserId: string
  createdAt: string
}

export interface Gift {
  id: string
  name: string
  emoji: string
  price: number
  description: string
}

export interface Report {
  id: string
  reporterId: string
  reportedUserId: string
  reason: string
  description?: string
  createdAt: string
  resolved: boolean
}

export interface Block {
  id: string
  userId: string
  blockedUserId: string
  createdAt: string
}
