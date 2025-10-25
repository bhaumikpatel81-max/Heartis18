"use client"

import Image from "next/image"

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#E6E6FA] to-[#D8BFD8] overflow-hidden">
      <div className="animate-fadeInScale mb-6">
        <div className="w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center overflow-hidden">
          <Image
            src="/heartis-logo.png"
            alt="Heartis Logo"
            width={96}
            height={96}
            priority
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Heartis text with slide-up animation */}
      <div className="animate-slideUp mb-2">
        <h1 className="text-4xl font-bold text-[#9370DB] text-center" style={{ fontFamily: "Harlow Solid, serif" }}>
          Heartis
        </h1>
      </div>

      {/* Tagline with fade-in */}
      <div className="animate-slideUp" style={{ animationDelay: "0.2s" }}>
        <p className="text-lg text-[#718096] text-center font-light">Find Your Heart's Connection</p>
      </div>

      {/* Loading indicator */}
      <div className="mt-12 flex gap-2">
        <div className="w-2 h-2 rounded-full bg-[#9370DB] animate-pulse" />
        <div className="w-2 h-2 rounded-full bg-[#9370DB] animate-pulse" style={{ animationDelay: "0.2s" }} />
        <div className="w-2 h-2 rounded-full bg-[#9370DB] animate-pulse" style={{ animationDelay: "0.4s" }} />
      </div>
    </div>
  )
}
