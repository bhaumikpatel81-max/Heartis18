"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { storage } from "@/lib/storage"
import type { User } from "@/lib/types"

export default function SettingsPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    ageMin: 18,
    ageMax: 100,
    distance: 50,
    gender: "everyone",
    nsfwEnabled: false,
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
        email: user.email,
        phone: user.phone,
        ageMin: user.ageRange.min,
        ageMax: user.ageRange.max,
        distance: user.distanceRange,
        gender: user.lookingFor[0] || "everyone",
        nsfwEnabled: user.nsfwEnabled,
      })
      setLoading(false)
    }

    initializePage()
  }, [router])

  const handleLogout = () => {
    storage.clearAuthToken()
    storage.clearUser()
    router.push("/login")
  }

  const handleDeleteAccount = () => {
    if (confirm("Are you sure? This action cannot be undone.")) {
      storage.clearAuthToken()
      storage.clearUser()
      router.push("/login")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    )
  }

  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8]">
      {/* Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-sm border-b border-border z-40">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <button
            onClick={() => router.push("/profile")}
            className="text-primary hover:text-primary/80 transition-smooth"
          >
            ←
          </button>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Account Settings */}
        <div className="bg-white rounded-lg overflow-hidden">
          <button
            onClick={() => setExpandedSection(expandedSection === "account" ? null : "account")}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-smooth"
          >
            <h2 className="font-semibold text-foreground">Account Settings</h2>
            <span className={`transition-transform ${expandedSection === "account" ? "rotate-180" : ""}`}>▼</span>
          </button>
          {expandedSection === "account" && (
            <div className="px-6 py-4 border-t border-border space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm">{formData.email}</span>
                  <span className="text-xs text-success">✓ Verified</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm">{formData.phone}</span>
                  <span className="text-xs text-success">✓ Verified</span>
                </div>
              </div>
              <Button variant="outline" className="w-full bg-transparent">
                Change Password
              </Button>
            </div>
          )}
        </div>

        {/* Discovery Settings */}
        <div className="bg-white rounded-lg overflow-hidden">
          <button
            onClick={() => setExpandedSection(expandedSection === "discovery" ? null : "discovery")}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-smooth"
          >
            <h2 className="font-semibold text-foreground">Discovery Settings</h2>
            <span className={`transition-transform ${expandedSection === "discovery" ? "rotate-180" : ""}`}>▼</span>
          </button>
          {expandedSection === "discovery" && (
            <div className="px-6 py-4 border-t border-border space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Show Me</label>
                <div className="flex gap-2">
                  {["female", "male", "everyone"].map((option) => (
                    <button
                      key={option}
                      onClick={() => setFormData((prev) => ({ ...prev, gender: option }))}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-smooth ${
                        formData.gender === option
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground hover:bg-muted/80"
                      }`}
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Age Range: {formData.ageMin} - {formData.ageMax}
                </label>
                <div className="flex gap-2">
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

              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <label className="text-sm font-medium text-foreground">Show NSFW profiles</label>
                <input
                  type="checkbox"
                  checked={formData.nsfwEnabled}
                  onChange={(e) => setFormData((prev) => ({ ...prev, nsfwEnabled: e.target.checked }))}
                  className="w-4 h-4"
                />
              </div>
            </div>
          )}
        </div>

        {/* Privacy & Safety */}
        <div className="bg-white rounded-lg overflow-hidden">
          <button
            onClick={() => setExpandedSection(expandedSection === "privacy" ? null : "privacy")}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-smooth"
          >
            <h2 className="font-semibold text-foreground">Privacy & Safety</h2>
            <span className={`transition-transform ${expandedSection === "privacy" ? "rotate-180" : ""}`}>▼</span>
          </button>
          {expandedSection === "privacy" && (
            <div className="px-6 py-4 border-t border-border space-y-3">
              <Button variant="outline" className="w-full bg-transparent">
                View Terms of Service
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                View Privacy Policy
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                Report a Problem
              </Button>
            </div>
          )}
        </div>

        {/* Account Actions */}
        <div className="bg-white rounded-lg overflow-hidden">
          <button
            onClick={() => setExpandedSection(expandedSection === "actions" ? null : "actions")}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-smooth"
          >
            <h2 className="font-semibold text-foreground">Account Actions</h2>
            <span className={`transition-transform ${expandedSection === "actions" ? "rotate-180" : ""}`}>▼</span>
          </button>
          {expandedSection === "actions" && (
            <div className="px-6 py-4 border-t border-border space-y-3">
              <Button variant="outline" className="w-full bg-transparent">
                Pause Account
              </Button>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full bg-transparent text-primary hover:bg-primary/10"
              >
                Log Out
              </Button>
              <Button
                onClick={handleDeleteAccount}
                variant="outline"
                className="w-full bg-transparent text-destructive hover:bg-destructive/10"
              >
                Delete Account
              </Button>
            </div>
          )}
        </div>

        {/* App Info */}
        <div className="bg-white rounded-lg p-6 text-center">
          <p className="text-sm text-muted-foreground mb-2">Heartis v1.0.0</p>
          <p className="text-xs text-muted-foreground">Find Your Heart's Connection</p>
        </div>
      </div>
    </div>
  )
}
