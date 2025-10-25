"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import SignupForm from "@/components/auth/signup-form"
import { storage } from "@/lib/storage"

export default function SignupPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect if already logged in
    const authToken = storage.getAuthToken()
    if (authToken) {
      router.push("/discover")
    }
  }, [router])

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

      {/* Signup Form Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-foreground mb-6">Create Your Account</h2>
        <SignupForm />
      </div>
    </div>
  )
}
