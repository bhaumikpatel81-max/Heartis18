"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import PhotoUpload from "@/components/profile-setup/photo-upload"
import InterestsSelector from "@/components/profile-setup/interests-selector"
import { db } from "@/lib/db"
import { storage } from "@/lib/storage"

export default function ProfileSetupPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get("email") || ""

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    photos: [] as string[],
    bio: "",
    location: { city: "", state: "", country: "" },
    height: "",
    education: "",
    occupation: "",
    company: "",
    interests: [] as string[],
    relationshipGoal: "long-term",
    drinking: "socially",
    smoking: "no",
    exercise: "often",
    lookingFor: "female",
    ageMin: 24,
    ageMax: 35,
    distance: 50,
  })

  useEffect(() => {
    // Verify user is in signup flow
    if (!email) {
      router.push("/signup")
    }
  }, [email, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleLocationChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      location: { ...prev.location, [field]: value },
    }))
  }

  const validateStep = (stepNum: number) => {
    setError("")

    if (stepNum === 1) {
      if (formData.photos.length < 2) {
        setError("Please upload at least 2 photos")
        return false
      }
    } else if (stepNum === 2) {
      if (!formData.bio.trim()) {
        setError("Please write a bio")
        return false
      }
      if (!formData.location.city) {
        setError("Please enter your city")
        return false
      }
    } else if (stepNum === 3) {
      if (formData.interests.length < 5) {
        setError("Please select at least 5 interests")
        return false
      }
    }

    return true
  }

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1)
    }
  }

  const handleComplete = async () => {
    if (!validateStep(4)) return

    setLoading(true)
    try {
      // Get user by email
      const user = await db.users.getByEmail(email)
      if (!user) {
        setError("User not found")
        setLoading(false)
        return
      }

      // Update user profile
      const updatedUser = await db.users.update(user.id, {
        photos: formData.photos,
        bio: formData.bio,
        location: {
          ...user.location,
          city: formData.location.city,
          state: formData.location.state,
          country: formData.location.country,
        },
        height: formData.height,
        education: formData.education,
        occupation: formData.occupation,
        company: formData.company,
        interests: formData.interests,
        relationshipGoal: formData.relationshipGoal as any,
        drinking: formData.drinking as any,
        smoking: formData.smoking as any,
        exercise: formData.exercise as any,
        lookingFor: [formData.lookingFor] as any,
        ageRange: { min: formData.ageMin, max: formData.ageMax },
        distanceRange: formData.distance,
        profileComplete: 85,
      })

      // Store user and redirect
      storage.setUser(updatedUser)
      router.push("/discover")
    } catch (err) {
      setError("Failed to complete profile setup")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[#9370DB] mb-2" style={{ fontFamily: "Harlow Solid, serif" }}>
            Complete Your Profile
          </h1>
          <p className="text-[#718096]">Step {step} of 4</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="w-full bg-white/50 rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Upload Your Photos</h2>
                <p className="text-muted-foreground">Add 2-6 photos to get started</p>
              </div>
              <PhotoUpload
                photos={formData.photos}
                onPhotosChange={(photos) => setFormData((prev) => ({ ...prev, photos }))}
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">About You</h2>
                <p className="text-muted-foreground">Tell us about yourself</p>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  placeholder="Write something about yourself..."
                  className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  rows={4}
                />
                <p className="text-xs text-muted-foreground mt-1">{formData.bio.length}/500 characters</p>
              </div>

              {/* Location */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">City</label>
                  <Input
                    type="text"
                    value={formData.location.city}
                    onChange={(e) => handleLocationChange("city", e.target.value)}
                    placeholder="New York"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">State/Province</label>
                  <Input
                    type="text"
                    value={formData.location.state}
                    onChange={(e) => handleLocationChange("state", e.target.value)}
                    placeholder="NY"
                  />
                </div>
              </div>

              {/* Height, Education, Occupation */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Height</label>
                  <select
                    name="height"
                    value={formData.height}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select height</option>
                    <option value="5'0">5'0"</option>
                    <option value="5'4">5'4"</option>
                    <option value="5'8">5'8"</option>
                    <option value="6'0">6'0"</option>
                    <option value="6'4">6'4"</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Education</label>
                  <select
                    name="education"
                    value={formData.education}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select education</option>
                    <option value="High School">High School</option>
                    <option value="Some College">Some College</option>
                    <option value="Bachelor's">Bachelor's Degree</option>
                    <option value="Master's">Master's Degree</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Occupation</label>
                <Input
                  type="text"
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleInputChange}
                  placeholder="Software Engineer"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Your Interests</h2>
                <p className="text-muted-foreground">Select 5-10 interests that describe you</p>
              </div>
              <InterestsSelector
                selected={formData.interests}
                onSelectionChange={(interests) => setFormData((prev) => ({ ...prev, interests }))}
              />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Dating Preferences</h2>
                <p className="text-muted-foreground">Who are you looking for?</p>
              </div>

              {/* Looking For */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">Looking for</label>
                <div className="flex gap-4">
                  {["female", "male", "everyone"].map((option) => (
                    <label key={option} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="lookingFor"
                        value={option}
                        checked={formData.lookingFor === option}
                        onChange={handleInputChange}
                        className="w-4 h-4"
                      />
                      <span className="text-sm capitalize">{option}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Age Range */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Age Range: {formData.ageMin} - {formData.ageMax}
                </label>
                <div className="flex gap-4">
                  <input
                    type="range"
                    min="18"
                    max="100"
                    value={formData.ageMin}
                    onChange={(e) => setFormData((prev) => ({ ...prev, ageMin: Number.parseInt(e.target.value) }))}
                    className="flex-1"
                  />
                  <input
                    type="range"
                    min="18"
                    max="100"
                    value={formData.ageMax}
                    onChange={(e) => setFormData((prev) => ({ ...prev, ageMax: Number.parseInt(e.target.value) }))}
                    className="flex-1"
                  />
                </div>
              </div>

              {/* Distance */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Distance: Up to {formData.distance} km
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={formData.distance}
                  onChange={(e) => setFormData((prev) => ({ ...prev, distance: Number.parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>

              {/* Lifestyle */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Drinking</label>
                  <select
                    name="drinking"
                    value={formData.drinking}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                  >
                    <option value="never">Never</option>
                    <option value="socially">Socially</option>
                    <option value="regularly">Regularly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Smoking</label>
                  <select
                    name="smoking"
                    value={formData.smoking}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="socially">Socially</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">{error}</div>}
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-3">
          {step > 1 && (
            <Button variant="outline" className="flex-1 bg-white" onClick={() => setStep(step - 1)} disabled={loading}>
              Back
            </Button>
          )}
          <Button
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={step === 4 ? handleComplete : handleNext}
            disabled={loading}
          >
            {loading ? "Processing..." : step === 4 ? "Complete Profile" : "Next"}
          </Button>
        </div>

        {/* Skip Option */}
        {step < 4 && (
          <button
            onClick={() => setStep(step + 1)}
            className="w-full mt-3 text-sm text-muted-foreground hover:text-foreground transition-smooth"
          >
            Skip for now
          </button>
        )}
      </div>
    </div>
  )
}
