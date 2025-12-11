import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type StatusType = string

const statusConfig: Record<string, { label: string; className: string }> = {
  // Project statuses
  proposal_pending: { label: "Pending", className: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" },
  proposal_submitted: { label: "Submitted", className: "bg-blue-500/20 text-blue-500 border-blue-500/30" },
  proposal_approved: { label: "Approved", className: "bg-green-500/20 text-green-500 border-green-500/30" },
  proposal_rejected: { label: "Rejected", className: "bg-red-500/20 text-red-500 border-red-500/30" },
  in_progress: { label: "In Progress", className: "bg-blue-500/20 text-blue-500 border-blue-500/30" },
  mid_evaluation: { label: "Mid Evaluation", className: "bg-purple-500/20 text-purple-500 border-purple-500/30" },
  final_evaluation: { label: "Final Evaluation", className: "bg-orange-500/20 text-orange-500 border-orange-500/30" },
  completed: { label: "Completed", className: "bg-green-500/20 text-green-500 border-green-500/30" },
  // Milestone statuses
  upcoming: { label: "Upcoming", className: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
  overdue: { label: "Overdue", className: "bg-red-500/20 text-red-500 border-red-500/30" },
  // Document statuses
  pending_review: { label: "Pending Review", className: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" },
  approved: { label: "Approved", className: "bg-green-500/20 text-green-500 border-green-500/30" },
  rejected: { label: "Rejected", className: "bg-red-500/20 text-red-500 border-red-500/30" },
  revision_required: { label: "Revision Required", className: "bg-orange-500/20 text-orange-500 border-orange-500/30" },
  // Proposal statuses
  pending: { label: "Pending", className: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" },
}

// Default fallback for unknown statuses
const defaultConfig = { label: "Unknown", className: "bg-muted text-muted-foreground border-muted" }

interface StatusBadgeProps {
  status: StatusType
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || defaultConfig
  return (
    <Badge variant="outline" className={cn("border", config.className)}>
      {config.label}
    </Badge>
  )
}
