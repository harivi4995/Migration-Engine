"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function NotificationsPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to settings where notifications are now managed
    router.replace("/settings?tab=notifications")
  }, [router])

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <p className="text-slate-500">Redirecting to engine settings...</p>
      </div>
    </div>
  )
}
