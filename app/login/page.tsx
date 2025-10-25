"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import LoginForm from "@/components/auth/login-form"
import { storage } from "@/lib/storage"
import type { User } from "@/lib/types"

export default function LoginPage() {
  const router = useRouter()
  const [showGuestLogin, setShowGuestLogin] = useState(false)

  useEffect(() => {
    // Redirect if already logged in
    const authToken = storage.getAuthToken()
    if (authToken) {
      router.push("/discover")
    }
  }, [router])

  const handleGuestLogin = async () => {
    try {
      // Create a guest user
      const guestUser: User = {
        id: `guest_${Date.now()}`,
        email: `guest_${Date.now()}@heartis.local`,
        phone: "",
        fullName: "Guest User",
        dateOfBirth: new Date(2000, 0, 1).toISOString(),
        gender: "Prefer not to say",
        profilePhoto: "/placeholder-user.jpg",
        bio: "I'm exploring Heartis as a guest",
        location: "Worldwide",
        height: "5'8\"",
        education: "Other",
        occupation: "Guest",
        company: "",
        relationshipGoal: "Still figuring it out",
        drinking: "Prefer not to say",
        smoking: "Prefer not to say",
        exercise: "Sometimes",
        interests: ["Travel", "Music", "Food & Dining"],
        lookingFor: "Everyone",
        ageRange: { min: 18, max: 100 },
        distance: 100,
        emailVerified: true,
        phoneVerified: true,
        profileComplete: 60,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isGuest: true,
      }

      // Store guest user
      const token = `guest_token_${Date.now()}`
      storage.setAuthToken(token)
      storage.setUser(guestUser)

      // Redirect to discover
      router.push("/discover")
    } catch (err) {
      console.error("Guest login failed:", err)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center overflow-hidden">
            <Image
              src="/heartis-logo.png"
              alt="Heartis Logo"
              width={80}
              height={80}
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-[#9370DB] mb-2" style={{ fontFamily: "Harlow Solid, serif" }}>
          Heartis
        </h1>
        <p className="text-[#718096]">Find Your Heart's Connection</p>
      </div>

      {/* Login Form Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-foreground mb-6">Welcome Back</h2>
        <LoginForm />

        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-center text-sm text-muted-foreground mb-4">Want to explore first?</p>
          <button
            onClick={handleGuestLogin}
            className="w-full py-2 px-4 rounded-lg border-2 border-[#9370DB] text-[#9370DB] font-semibold hover:bg-[#9370DB]/5 transition-smooth"
          >
            Continue as Guest
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-sm text-muted-foreground max-w-md">
        <p>
          By logging in, you agree to our{" "}
          <a href="#" className="text-primary hover:underline">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="text-primary hover:underline">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  )
}
