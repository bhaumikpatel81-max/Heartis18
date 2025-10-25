"use client"

import Image from "next/image"

interface HeartiLogoProps {
  size?: "sm" | "md" | "lg"
  showText?: boolean
  className?: string
}

export default function HeartiLogo({ size = "md", showText = false, className = "" }: HeartiLogoProps) {
  const sizeMap = {
    sm: { width: 40, height: 40 },
    md: { width: 60, height: 60 },
    lg: { width: 100, height: 100 },
  }

  const { width, height } = sizeMap[size]

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className="relative rounded-full bg-white shadow-lg p-2">
        <Image
          src="/heartis-logo.png"
          alt="Heartis Logo"
          width={width}
          height={height}
          priority
          className="rounded-full"
        />
      </div>
      {showText && (
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#9370DB]" style={{ fontFamily: "Harlow Solid, serif" }}>
            Heartis
          </h1>
          <p className="text-sm text-[#718096]">Find Your Heart's Connection</p>
        </div>
      )}
    </div>
  )
}
