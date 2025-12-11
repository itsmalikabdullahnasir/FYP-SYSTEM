"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useFYP } from "@/lib/fyp-context"
import { GraduationCap } from "lucide-react"

export default function HomePage() {
  const router = useRouter()
  const { isAuthenticated, currentUser } = useFYP()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated && currentUser) {
        router.push(`/${currentUser.role}`)
      } else {
        router.push("/login")
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [isAuthenticated, currentUser, router])

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse">
          <GraduationCap className="h-8 w-8 text-primary" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-muted-foreground text-sm">Loading FYP Management System...</p>
        </div>
      </div>
    </div>
  )
}
