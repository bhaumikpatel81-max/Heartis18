"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { validateEmail, validatePhone, validatePassword, isAdult, generateUserId } from "@/lib/auth"
import { db } from "@/lib/db"
import type { User } from "@/lib/types"

export default function SignupForm() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    countryCode: "+1",
    dateOfBirth: "",
    gender: "male",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
    agreePrivacy: false,
    agreeAge: false,
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const validateStep1 = () => {
    setError("")

    if (!formData.fullName.trim() || formData.fullName.length < 2 || formData.fullName.length > 50) {
      setError("Full name must be between 2 and 50 characters")
      return false
    }

    if (!validateEmail(formData.email)) {
      setError("Please enter a valid email address")
      return false
    }

    if (!validatePhone(formData.countryCode + formData.phone)) {
      setError("Please enter a valid phone number")
      return false
    }

    if (!formData.dateOfBirth) {
      setError("Please select your date of birth")
      return false
    }

    if (!isAdult(formData.dateOfBirth)) {
      setError("You must be at least 18 years old to use Heartis")
      return false
    }

    if (!formData.agreeAge) {
      setError("You must confirm you are 18 years or older")
      return false
    }

    if (!formData.agreeTerms || !formData.agreePrivacy) {
      setError("You must agree to Terms of Service and Privacy Policy")
      return false
    }

    return true
  }

  const validateStep2 = () => {
    setError("")

    if (!validatePassword(formData.password)) {
      setError("Password must be at least 8 characters with uppercase, lowercase, number, and special character")
      return false
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return false
    }

    return true
  }

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2)
    } else if (step === 2 && validateStep2()) {
      handleSignup()
    }
  }

  const handleSignup = async () => {
    setLoading(true)
    try {
      // Check if email or phone already exists
      const existingEmail = await db.users.getByEmail(formData.email)
      const existingPhone = await db.users.getByPhone(formData.countryCode + formData.phone)

      if (existingEmail) {
        setError("Email already registered")
        setLoading(false)
        return
      }

      if (existingPhone) {
        setError("Phone number already registered")
        setLoading(false)
        return
      }

      // Create user
      const newUser: User = {
        id: generateUserId(),
        email: formData.email,
        phone: formData.countryCode + formData.phone,
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender as any,
        location: {
          city: "",
          state: "",
          country: "",
          latitude: 0,
          longitude: 0,
        },
        interests: [],
        lookingFor: ["female"],
        ageRange: { min: 18, max: 100 },
        distanceRange: 50,
        photos: [],
        emailVerified: false,
        phoneVerified: false,
        photoVerified: false,
        nsfwEnabled: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        isOnline: true,
        profileComplete: 10,
      }

      await db.users.create(newUser)

      // Redirect to email verification
      router.push(`/verify-email?email=${encodeURIComponent(formData.email)}`)
    } catch (err) {
      setError("Signup failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">Step {step} of 2</span>
          <span className="text-sm text-muted-foreground">{Math.round((step / 2) * 100)}%</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / 2) * 100}%` }}
          />
        </div>
      </div>

      <form className="space-y-4">
        {step === 1 ? (
          <>
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
              <Input
                type="text"
                name="fullName"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={handleInputChange}
                disabled={loading}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Email</label>
              <Input
                type="email"
                name="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={handleInputChange}
                disabled={loading}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
              <div className="flex gap-2">
                <select
                  name="countryCode"
                  value={formData.countryCode}
                  onChange={handleInputChange}
                  className="w-20 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                  disabled={loading}
                >
                  <option value="+1">+1</option>
                  <option value="+44">+44</option>
                  <option value="+91">+91</option>
                  <option value="+86">+86</option>
                  <option value="+81">+81</option>
                  <option value="+33">+33</option>
                  <option value="+49">+49</option>
                  <option value="+39">+39</option>
                  <option value="+34">+34</option>
                  <option value="+61">+61</option>
                </select>
                <Input
                  type="tel"
                  name="phone"
                  placeholder="(555) 123-4567"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="flex-1"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Date of Birth</label>
              <Input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                disabled={loading}
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                disabled={loading}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </div>

            {/* Checkboxes */}
            <div className="space-y-3 pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="agreeAge"
                  checked={formData.agreeAge}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded border-border mt-1"
                  disabled={loading}
                />
                <span className="text-sm text-muted-foreground">I confirm I am 18 years or older</span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded border-border mt-1"
                  disabled={loading}
                />
                <span className="text-sm text-muted-foreground">
                  I agree to{" "}
                  <a href="#" className="text-primary hover:underline">
                    Terms of Service
                  </a>
                </span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="agreePrivacy"
                  checked={formData.agreePrivacy}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded border-border mt-1"
                  disabled={loading}
                />
                <span className="text-sm text-muted-foreground">
                  I agree to{" "}
                  <a href="#" className="text-primary hover:underline">
                    Privacy Policy
                  </a>
                </span>
              </label>
            </div>
          </>
        ) : (
          <>
            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Password</label>
              <Input
                type="password"
                name="password"
                placeholder="Min 8 chars: uppercase, lowercase, number, special char"
                value={formData.password}
                onChange={handleInputChange}
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground mt-2">
                Must contain: uppercase, lowercase, number, and special character (@$!%*?&)
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Confirm Password</label>
              <Input
                type="password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                disabled={loading}
              />
            </div>
          </>
        )}

        {/* Error Message */}
        {error && <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">{error}</div>}

        {/* Navigation Buttons */}
        <div className="flex gap-3 pt-4">
          {step === 2 && (
            <Button
              type="button"
              variant="outline"
              className="flex-1 bg-transparent"
              onClick={() => setStep(1)}
              disabled={loading}
            >
              Back
            </Button>
          )}
          <Button
            type="button"
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handleNext}
            disabled={loading}
          >
            {loading ? "Processing..." : step === 1 ? "Next" : "Create Account"}
          </Button>
        </div>
      </form>

      {/* Login Link */}
      <p className="text-center text-sm text-muted-foreground mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-primary font-semibold hover:underline">
          Log In
        </Link>
      </p>
    </div>
  )
}
