"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useFYP } from "@/lib/fyp-context"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  LayoutDashboard,
  FileText,
  Upload,
  ClipboardCheck,
  Calendar,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  GraduationCap,
  UserCog,
  BarChart3,
  FolderOpen,
  Bell,
  BookOpen,
  Briefcase,
  Target,
} from "lucide-react"

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
}

const studentNavItems: NavItem[] = [
  { label: "Dashboard", href: "/student", icon: LayoutDashboard },
  { label: "My Project", href: "/student/project", icon: FolderOpen },
  { label: "Submit Proposal", href: "/student/proposal", icon: FileText },
  { label: "Documents", href: "/student/documents", icon: Upload },
  { label: "Evaluations", href: "/student/evaluations", icon: ClipboardCheck },
  { label: "Milestones", href: "/student/milestones", icon: Calendar },
]

const supervisorNavItems: NavItem[] = [
  { label: "Dashboard", href: "/supervisor", icon: LayoutDashboard },
  { label: "My Students", href: "/supervisor/students", icon: Users },
  { label: "Proposals", href: "/supervisor/proposals", icon: FileText },
  { label: "Documents", href: "/supervisor/documents", icon: FolderOpen },
  { label: "Evaluations", href: "/supervisor/evaluations", icon: ClipboardCheck },
  { label: "Milestones", href: "/supervisor/milestones", icon: Target },
]

const adminNavItems: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Assign Supervisors", href: "/admin/assign", icon: UserCog },
  { label: "Sessions", href: "/admin/sessions", icon: Calendar },
  { label: "Milestones", href: "/admin/milestones", icon: BookOpen },
  { label: "Rubrics", href: "/admin/rubrics", icon: ClipboardCheck },
  { label: "System Logs", href: "/admin/logs", icon: Settings },
]

const coordinatorNavItems: NavItem[] = [
  { label: "Dashboard", href: "/coordinator", icon: LayoutDashboard },
  { label: "Overview", href: "/coordinator/overview", icon: BarChart3 },
  { label: "Projects", href: "/coordinator/projects", icon: Briefcase },
  { label: "Supervisors", href: "/coordinator/supervisors", icon: GraduationCap },
  { label: "Reports", href: "/coordinator/reports", icon: FileText },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const { currentUser, logout, notifications } = useFYP()
  const { theme, toggleTheme } = useTheme()

  if (!currentUser) return null

  const getNavItems = (): NavItem[] => {
    switch (currentUser.role) {
      case "student":
        return studentNavItems
      case "supervisor":
        return supervisorNavItems
      case "admin":
        return adminNavItems
      case "coordinator":
        return coordinatorNavItems
      default:
        return []
    }
  }

  const navItems = getNavItems()
  const unreadNotifications = notifications.filter((n) => n.userId === currentUser.id && !n.read).length

  const getRoleLabel = () => {
    switch (currentUser.role) {
      case "student":
        return "Student"
      case "supervisor":
        return "Supervisor"
      case "admin":
        return "Administrator"
      case "coordinator":
        return "FYP Coordinator"
      default:
        return ""
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-card border-r border-border transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="font-semibold text-foreground">FYP System</span>
            </div>
          )}
          <Button variant="ghost" size="icon" onClick={() => setCollapsed(!collapsed)} className="h-8 w-8">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* User Info */}
        <div className={cn("border-b border-border p-4", collapsed && "px-2")}>
          <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(currentUser.name)}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-foreground">{currentUser.name}</p>
                <p className="truncate text-xs text-muted-foreground">{getRoleLabel()}</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      collapsed && "justify-center px-2",
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                    {!collapsed && item.badge && item.badge > 0 && (
                      <Badge variant="destructive" className="ml-auto">
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Footer Actions */}
        <div className="border-t border-border p-2 space-y-1">
          <Link
            href={`/${currentUser.role}/notifications`}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
              collapsed && "justify-center px-2",
            )}
          >
            <div className="relative">
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </div>
            {!collapsed && <span>Notifications</span>}
          </Link>

          <button
            onClick={toggleTheme}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
              collapsed && "justify-center px-2",
            )}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            {!collapsed && <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
          </button>

          <button
            onClick={logout}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors",
              collapsed && "justify-center px-2",
            )}
          >
            <LogOut className="h-5 w-5" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  )
}
