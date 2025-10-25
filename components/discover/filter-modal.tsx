"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

interface FilterModalProps {
  isOpen: boolean
  onClose: () => void
  onApply: (filters: any) => void
  initialFilters?: any
}

export default function FilterModal({ isOpen, onClose, onApply, initialFilters = {} }: FilterModalProps) {
  const [filters, setFilters] = useState({
    ageMin: initialFilters.ageMin || 18,
    ageMax: initialFilters.ageMax || 100,
    distance: initialFilters.distance || 50,
    gender: initialFilters.gender || "everyone",
    education: initialFilters.education || "",
    relationshipGoal: initialFilters.relationshipGoal || "",
    nsfwEnabled: initialFilters.nsfwEnabled || false,
  })

  const handleApply = () => {
    onApply(filters)
    onClose()
  }

  const handleReset = () => {
    setFilters({
      ageMin: 18,
      ageMax: 100,
      distance: 50,
      gender: "everyone",
      education: "",
      relationshipGoal: "",
      nsfwEnabled: false,
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center md:justify-center">
      <div className="bg-background w-full md:max-w-md rounded-t-2xl md:rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-foreground mb-6">Filters</h2>

        {/* Age Range */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">
            Age: {filters.ageMin} - {filters.ageMax}
          </label>
          <div className="flex gap-2">
            <input
              type="range"
              min="18"
              max="100"
              value={filters.ageMin}
              onChange={(e) => setFilters({ ...filters, ageMin: Number.parseInt(e.target.value) })}
              className="flex-1"
            />
            <input
              type="range"
              min="18"
              max="100"
              value={filters.ageMax}
              onChange={(e) => setFilters({ ...filters, ageMax: Number.parseInt(e.target.value) })}
              className="flex-1"
            />
          </div>
        </div>

        {/* Distance */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">
            Distance: Up to {filters.distance} km
          </label>
          <input
            type="range"
            min="1"
            max="100"
            value={filters.distance}
            onChange={(e) => setFilters({ ...filters, distance: Number.parseInt(e.target.value) })}
            className="w-full"
          />
        </div>

        {/* Gender */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">Gender</label>
          <div className="flex gap-2">
            {["female", "male", "everyone"].map((option) => (
              <button
                key={option}
                onClick={() => setFilters({ ...filters, gender: option })}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-smooth ${
                  filters.gender === option
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">Education</label>
          <select
            value={filters.education}
            onChange={(e) => setFilters({ ...filters, education: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
          >
            <option value="">Any</option>
            <option value="High School">High School</option>
            <option value="Some College">Some College</option>
            <option value="Bachelor's">Bachelor's Degree</option>
            <option value="Master's">Master's Degree</option>
            <option value="PhD">PhD</option>
          </select>
        </div>

        {/* Relationship Goal */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">Relationship Goal</label>
          <select
            value={filters.relationshipGoal}
            onChange={(e) => setFilters({ ...filters, relationshipGoal: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
          >
            <option value="">Any</option>
            <option value="long-term">Long-term relationship</option>
            <option value="short-term">Short-term, open to long</option>
            <option value="friends">New friends</option>
            <option value="figuring-it-out">Still figuring it out</option>
          </select>
        </div>

        {/* NSFW Toggle */}
        <div className="mb-6 flex items-center justify-between">
          <label className="text-sm font-medium text-foreground">Show NSFW profiles</label>
          <input
            type="checkbox"
            checked={filters.nsfwEnabled}
            onChange={(e) => setFilters({ ...filters, nsfwEnabled: e.target.checked })}
            className="w-4 h-4"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleReset} className="flex-1 bg-transparent">
            Reset
          </Button>
          <Button onClick={handleApply} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">
            Apply Filters
          </Button>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-3 text-sm text-muted-foreground hover:text-foreground transition-smooth"
        >
          Close
        </button>
      </div>
    </div>
  )
}
