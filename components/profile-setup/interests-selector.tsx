"use client"

interface InterestsSelectorProps {
  selected: string[]
  onSelectionChange: (interests: string[]) => void
  minSelect?: number
  maxSelect?: number
}

const INTERESTS = [
  "Travel",
  "Food & Dining",
  "Fitness",
  "Music",
  "Movies & TV",
  "Books",
  "Art & Museums",
  "Gaming",
  "Sports",
  "Photography",
  "Dancing",
  "Cooking",
  "Hiking",
  "Yoga",
  "Fashion",
  "Technology",
  "Pets",
  "Coffee",
  "Wine Tasting",
  "Concerts",
  "Theater",
  "Volunteering",
  "Meditation",
  "Gardening",
]

export default function InterestsSelector({
  selected,
  onSelectionChange,
  minSelect = 5,
  maxSelect = 10,
}: InterestsSelectorProps) {
  const toggleInterest = (interest: string) => {
    if (selected.includes(interest)) {
      onSelectionChange(selected.filter((i) => i !== interest))
    } else if (selected.length < maxSelect) {
      onSelectionChange([...selected, interest])
    }
  }

  return (
    <div className="space-y-4">
      {/* Selection Counter */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Select {minSelect}-{maxSelect} interests
        </p>
        <span className="text-sm font-semibold text-primary">
          {selected.length}/{maxSelect}
        </span>
      </div>

      {/* Interests Grid */}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {INTERESTS.map((interest) => (
          <button
            key={interest}
            onClick={() => toggleInterest(interest)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-smooth ${
              selected.includes(interest)
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground hover:bg-muted/80"
            }`}
          >
            {interest}
          </button>
        ))}
      </div>

      {/* Validation Message */}
      {selected.length < minSelect && (
        <p className="text-sm text-warning">Please select at least {minSelect} interests</p>
      )}
    </div>
  )
}
