"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import PhotoUpload from "@/components/profile-setup/photo-upload"
import InterestsSelector from "@/components/profile-setup/interests-selector"
import { storage } from "@/lib/storage"
import { db } from "@/lib/db"
import type { User } from "@/lib/types"

export default function MyProfilePage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    photos: [] as string[],
    bio: "",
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
    const initializePage = async () => {
      const user = storage.getUser()
      if (!user) {
        router.push("/login")
        return
      }

      setCurrentUser(user)
      setFormData({
        photos: user.photos,
        bio: user.bio || "",
        height: user.height || "",
        education: user.education || "",
        occupation: user.occupation || "",
        company: user.company || "",
        interests: user.interests,
        relationshipGoal: user.relationshipGoal || "long-term",
        drinking: user.drinking || "socially",
        smoking: user.smoking || "no",
        exercise: user.exercise || "often",
        lookingFor: user.lookingFor[0] || "female",
        ageMin: user.ageRange.min,
        ageMax: user.ageRange.max,
        distance: user.distanceRange,
      })
      setLoading(false)
    }

    initializePage()
  }, [router])

  const handleSaveProfile = async () => {
    if (!currentUser) return

    setSaving(true)
    try {
      const updatedUser = await db.users.update(currentUser.id, {
        photos: formData.photos,
        bio: formData.bio,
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
      })

      storage.setUser(updatedUser)
      setCurrentUser(updatedUser)
      setIsEditing(false)
    } catch (err) {
      alert("Failed to save profile")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!currentUser) return null

  const profileComplete = Math.round(
    (((formData.photos.length > 0 ? 20 : 0) +
      (formData.bio ? 15 : 0) +
      (formData.interests.length > 0 ? 15 : 0) +
      (formData.height ? 10 : 0) +
      (formData.education ? 10 : 0) +
      (formData.occupation ? 10 : 0) +
      (currentUser.emailVerified ? 5 : 0) +
      (currentUser.phoneVerified ? 5 : 0)) /
      100) *
      100,
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8]">
      {/* Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-sm border-b border-border z-40">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  className="bg-transparent"
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveProfile}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save"}
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setIsEditing(true)} className="bg-transparent">
                  Edit
                </Button>
                <Button onClick={() => router.push("/settings")} className="bg-muted hover:bg-muted/80 text-foreground">
                  Settings
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Profile Completion */}
        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-foreground">Profile Completion</h3>
            <span className="text-sm font-bold text-primary">{profileComplete}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${profileComplete}%` }} />
          </div>
        </div>

        {isEditing ? (
          <>
            {/* Edit Mode */}
            <div className="bg-white rounded-lg p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-foreground mb-4">Photos</h3>
                <PhotoUpload
                  photos={formData.photos}
                  onPhotosChange={(photos) => setFormData((prev) => ({ ...prev, photos }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Height</label>
                  <select
                    value={formData.height}
                    onChange={(e) => setFormData((prev) => ({ ...prev, height: e.target.value }))}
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
                    value={formData.education}
                    onChange={(e) => setFormData((prev) => ({ ...prev, education: e.target.value }))}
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
                  value={formData.occupation}
                  onChange={(e) => setFormData((prev) => ({ ...prev, occupation: e.target.value }))}
                  placeholder="Software Engineer"
                />
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-4">Interests</h3>
                <InterestsSelector
                  selected={formData.interests}
                  onSelectionChange={(interests) => setFormData((prev) => ({ ...prev, interests }))}
                />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* View Mode */}
            <div className="bg-white rounded-lg p-6 space-y-6">
              {/* Photos */}
              {formData.photos.length > 0 && (
                <div>
                  <h3 className="font-semibold text-foreground mb-4">Photos</h3>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {formData.photos.map((photo, index) => (
                      <div key={index} className="relative w-full aspect-square rounded-lg overflow-hidden">
                        <Image
                          src={photo || "/placeholder.svg"}
                          alt={`Photo ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                        {index === 0 && (
                          <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded">
                            Main
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bio */}
              {formData.bio && (
                <div>
                  <h3 className="font-semibold text-foreground mb-2">About</h3>
                  <p className="text-muted-foreground">{formData.bio}</p>
                </div>
              )}

              {/* Basic Info */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">Basic Info</h3>
                <div className="grid grid-cols-2 gap-3">
                  {formData.height && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-xs text-muted-foreground">Height</p>
                      <p className="font-semibold text-foreground">{formData.height}</p>
                    </div>
                  )}
                  {formData.education && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-xs text-muted-foreground">Education</p>
                      <p className="font-semibold text-foreground">{formData.education}</p>
                    </div>
                  )}
                  {formData.occupation && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-xs text-muted-foreground">Occupation</p>
                      <p className="font-semibold text-foreground">{formData.occupation}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Interests */}
              {formData.interests.length > 0 && (
                <div>
                  <h3 className="font-semibold text-foreground mb-3">Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {formData.interests.map((interest) => (
                      <div
                        key={interest}
                        className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium"
                      >
                        {interest}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Verification */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">Verification</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span className="text-sm text-foreground">Email</span>
                    <span className={currentUser.emailVerified ? "text-success" : "text-warning"}>
                      {currentUser.emailVerified ? "✓ Verified" : "Pending"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span className="text-sm text-foreground">Phone</span>
                    <span className={currentUser.phoneVerified ? "text-success" : "text-warning"}>
                      {currentUser.phoneVerified ? "✓ Verified" : "Pending"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
