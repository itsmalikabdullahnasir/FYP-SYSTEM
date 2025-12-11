"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useFYP } from "@/lib/fyp-context"
import { Sidebar } from "./sidebar"
import type { UserRole } from "@/lib/types"

interface DashboardLayoutProps {
  children: React.ReactNode
  requiredRole: UserRole
}

export function DashboardLayout({ children, requiredRole }: DashboardLayoutProps) {
  const { currentUser, isAuthenticated } = useFYP()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
    } else if (currentUser?.role !== requiredRole) {
      router.push(`/${currentUser?.role}`)
    }
  }, [isAuthenticated, currentUser, requiredRole, router])

  if (!isAuthenticated || currentUser?.role !== requiredRole) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">{children}</main>
    </div>
  )
}
