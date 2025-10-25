"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { generateOTP } from "@/lib/auth"

export default function VerifyEmailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get("email") || ""

  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes

  useEffect(() => {
    // Timer for OTP expiration
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    // Resend cooldown timer
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendCooldown])

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`)
      nextInput?.focus()
    }
  }

  const handleVerify = async () => {
    setError("")
    const otpCode = otp.join("")

    if (otpCode.length !== 6) {
      setError("Please enter all 6 digits")
      return
    }

    setLoading(true)
    try {
      // In production, verify OTP with backend
      // For now, just proceed
      await new Promise((resolve) => setTimeout(resolve, 1000))
      router.push(`/verify-phone?email=${encodeURIComponent(email)}`)
    } catch (err) {
      setError("Invalid OTP. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError("")
    setResendCooldown(60)
    setTimeLeft(300)
    setOtp(["", "", "", "", "", ""])

    try {
      // In production, send OTP via email
      const newOtp = generateOTP()
      console.log("[v0] OTP sent to email:", newOtp)
    } catch (err) {
      setError("Failed to resend OTP. Please try again.")
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-[#9370DB] mb-2" style={{ fontFamily: "Harlow Solid, serif" }}>
          Heartis
        </h1>
        <p className="text-[#718096]">Verify Your Email</p>
      </div>

      {/* Verification Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Email Verification</h2>
        <p className="text-muted-foreground mb-6">We sent a 6-digit code to {email}</p>

        {/* OTP Input */}
        <div className="flex gap-2 mb-6">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              className="w-12 h-12 text-center text-2xl font-bold border-2 border-border rounded-lg focus:border-primary focus:outline-none transition-smooth"
              disabled={loading}
            />
          ))}
        </div>

        {/* Timer */}
        <div className="text-center mb-6">
          <p className="text-sm text-muted-foreground">
            Code expires in <span className="font-semibold text-foreground">{formatTime(timeLeft)}</span>
          </p>
        </div>

        {/* Error Message */}
        {error && <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm mb-4">{error}</div>}

        {/* Verify Button */}
        <Button
          onClick={handleVerify}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground mb-4"
          disabled={loading || otp.join("").length !== 6}
        >
          {loading ? "Verifying..." : "Verify Email"}
        </Button>

        {/* Resend Button */}
        <Button
          variant="outline"
          onClick={handleResend}
          className="w-full bg-transparent"
          disabled={resendCooldown > 0 || loading}
        >
          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Code"}
        </Button>
      </div>
    </div>
  )
}
