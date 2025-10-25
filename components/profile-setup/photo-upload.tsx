"use client"

import type React from "react"

import { useState, useRef } from "react"
import Image from "next/image"

interface PhotoUploadProps {
  photos: string[]
  onPhotosChange: (photos: string[]) => void
  maxPhotos?: number
}

export default function PhotoUpload({ photos, onPhotosChange, maxPhotos = 6 }: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState("")

  const handleFiles = (files: FileList) => {
    setError("")
    const newPhotos = [...photos]

    Array.from(files).forEach((file) => {
      if (newPhotos.length >= maxPhotos) {
        setError(`Maximum ${maxPhotos} photos allowed`)
        return
      }

      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB")
        return
      }

      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed")
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          newPhotos.push(e.target.result as string)
          onPhotosChange(newPhotos)
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    handleFiles(e.dataTransfer.files)
  }

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index)
    onPhotosChange(newPhotos)
  }

  const movePhoto = (fromIndex: number, toIndex: number) => {
    const newPhotos = [...photos]
    const [movedPhoto] = newPhotos.splice(fromIndex, 1)
    newPhotos.splice(toIndex, 0, movedPhoto)
    onPhotosChange(newPhotos)
  }

  return (
    <div className="space-y-4">
      {/* Photo Grid */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {photos.map((photo, index) => (
          <div key={index} className="relative group">
            <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-muted">
              <Image src={photo || "/placeholder.svg"} alt={`Photo ${index + 1}`} fill className="object-cover" />
              {index === 0 && (
                <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded">
                  Main
                </div>
              )}
            </div>
            <button
              onClick={() => removePhoto(index)}
              className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth"
            >
              ×
            </button>
          </div>
        ))}

        {/* Add Photo Button */}
        {photos.length < maxPhotos && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="relative w-full aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary transition-smooth flex items-center justify-center bg-muted/50 hover:bg-muted"
          >
            <div className="text-center">
              <div className="text-2xl mb-1">+</div>
              <div className="text-xs text-muted-foreground">Add Photo</div>
            </div>
          </button>
        )}
      </div>

      {/* Drag and Drop Area */}
      {photos.length < maxPhotos && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-smooth ${
            dragActive ? "border-primary bg-primary/5" : "border-border"
          }`}
        >
          <p className="text-sm text-muted-foreground">Drag and drop photos here</p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
            className="hidden"
          />
        </div>
      )}

      {/* Error Message */}
      {error && <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">{error}</div>}

      {/* Guidelines */}
      <div className="p-3 bg-secondary/20 rounded-lg text-sm text-muted-foreground">
        <p className="font-semibold text-foreground mb-1">Photo Guidelines:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Well-lit, clear photos with your face visible</li>
          <li>No group photos or filters</li>
          <li>Maximum 10MB per photo</li>
          <li>Minimum 2 photos required</li>
        </ul>
      </div>
    </div>
  )
}
