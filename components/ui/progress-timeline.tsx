import type React from "react"
import { cn } from "@/lib/utils"
import { Check, Clock, AlertCircle } from "lucide-react"
import type { MilestoneStatus } from "@/lib/types"

interface TimelineItem {
  id: string
  title: string
  description: string
  date: string
  status: MilestoneStatus
}

interface ProgressTimelineProps {
  items: TimelineItem[]
}

const statusConfig: Record<MilestoneStatus, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  completed: { icon: Check, color: "bg-accent text-accent-foreground" },
  in_progress: { icon: Clock, color: "bg-primary text-primary-foreground" },
  upcoming: { icon: Clock, color: "bg-muted text-muted-foreground" },
  overdue: { icon: AlertCircle, color: "bg-destructive text-destructive-foreground" },
}

export function ProgressTimeline({ items }: ProgressTimelineProps) {
  return (
    <div className="relative">
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
      <div className="space-y-6">
        {items.map((item, index) => {
          const config = statusConfig[item.status]
          const Icon = config.icon
          return (
            <div key={item.id} className="relative pl-10">
              <div
                className={cn("absolute left-0 flex h-8 w-8 items-center justify-center rounded-full", config.color)}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-foreground">{item.title}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{item.date}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
