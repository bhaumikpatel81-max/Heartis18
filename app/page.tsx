"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import SplashScreen from "@/components/splash-screen"
import { storage } from "@/lib/storage"

export default function Home() {
  const router = useRouter()
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false)

      // Check if user is authenticated
      const authToken = storage.getAuthToken()
      if (authToken) {
        router.push("/discover")
      } else {
        router.push("/login")
      }
    }, 3000)

    return () => clearTimeout(timer)
  }, [router])

  if (showSplash) {
    return <SplashScreen />
  }

  return null
}
