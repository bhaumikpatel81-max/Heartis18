"use client"

interface ActionButtonsProps {
  onPass: () => void
  onLike: () => void
  onSuperLike: () => void
  disabled?: boolean
}

export default function ActionButtons({ onPass, onLike, onSuperLike, disabled = false }: ActionButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-6 mt-8">
      {/* Pass Button */}
      <button
        onClick={onPass}
        disabled={disabled}
        className="w-14 h-14 rounded-full bg-red-100 hover:bg-red-200 text-red-500 flex items-center justify-center transition-smooth disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
      >
        <span className="text-2xl">✕</span>
      </button>

      {/* Super Like Button */}
      <button
        onClick={onSuperLike}
        disabled={disabled}
        className="w-16 h-16 rounded-full bg-yellow-100 hover:bg-yellow-200 text-yellow-500 flex items-center justify-center transition-smooth disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl scale-110"
      >
        <span className="text-3xl">⭐</span>
      </button>

      {/* Like Button */}
      <button
        onClick={onLike}
        disabled={disabled}
        className="w-14 h-14 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-500 flex items-center justify-center transition-smooth disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
      >
        <span className="text-2xl">💜</span>
      </button>
    </div>
  )
}
