"use client"

import { useFYP } from "@/lib/fyp-context"
import { Bell, Search, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useTheme } from "@/components/theme-provider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatDistanceToNow } from "date-fns"

interface HeaderProps {
  title: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {
  const { currentUser, notifications, markNotificationRead } = useFYP()
  const { theme, toggleTheme } = useTheme()

  if (!currentUser) return null

  const userNotifications = notifications.filter((n) => n.userId === currentUser.id)
  const unreadCount = userNotifications.filter((n) => !n.read).length

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "success":
        return "bg-success"
      case "warning":
        return "bg-warning"
      case "error":
        return "bg-destructive"
      case "proposal":
        return "bg-chart-1"
      case "document":
        return "bg-chart-2"
      case "evaluation":
        return "bg-chart-3"
      case "assignment":
        return "bg-chart-4"
      default:
        return "bg-primary"
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 backdrop-blur px-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search..." className="w-64 pl-9 bg-secondary/50 border-border" />
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="text-muted-foreground hover:text-foreground"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {unreadCount} new
                </Badge>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {userNotifications.length === 0 ? (
              <div className="p-6 text-center">
                <Bell className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                <p className="text-sm text-muted-foreground">No notifications yet</p>
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto scrollbar-thin">
                {userNotifications.slice(0, 8).map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    onClick={() => markNotificationRead(notification.id)}
                    className={`flex flex-col items-start gap-1 p-3 cursor-pointer ${!notification.read ? "bg-primary/5" : ""}`}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <div
                        className={`h-2 w-2 rounded-full shrink-0 ${!notification.read ? getNotificationColor(notification.type) : "bg-transparent"}`}
                      />
                      <span className="font-medium text-sm flex-1 truncate">{notification.title}</span>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground line-clamp-2 pl-4">{notification.message}</span>
                  </DropdownMenuItem>
                ))}
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
