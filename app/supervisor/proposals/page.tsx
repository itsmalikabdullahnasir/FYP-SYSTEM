"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { FileText, Check, X, RefreshCw, Clock } from "lucide-react"
import type { Supervisor, Proposal } from "@/lib/types"

export default function SupervisorProposalsPage() {
  const { currentUser, proposals, projects, students, reviewProposal, getProjectsBySupervisor } = useFYP()
  const { toast } = useToast()
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null)
  const [feedback, setFeedback] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const supervisor = currentUser as Supervisor
  const myProjects = getProjectsBySupervisor(supervisor?.id || "")
  const myProposals = proposals.filter((p) => myProjects.some((proj) => proj.id === p.projectId))

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { color: string; icon: typeof Check; label: string }> = {
      pending: { color: "bg-blue-500/20 text-blue-500", icon: Clock, label: "Pending" },
      approved: { color: "bg-green-500/20 text-green-500", icon: Check, label: "Approved" },
      rejected: { color: "bg-red-500/20 text-red-500", icon: X, label: "Rejected" },
      revision_required: { color: "bg-yellow-500/20 text-yellow-500", icon: RefreshCw, label: "Revision Required" },
    }
    return configs[status] || configs.pending
  }

  const handleReview = (status: "approved" | "rejected" | "revision_required") => {
    if (!selectedProposal) return

    reviewProposal(selectedProposal.id, status, feedback)
    toast({
      title: "Proposal Reviewed",
      description: `The proposal has been ${status.replace("_", " ")}.`,
    })
    setIsDialogOpen(false)
    setSelectedProposal(null)
    setFeedback("")
  }

  const openReviewDialog = (proposal: Proposal) => {
    setSelectedProposal(proposal)
    setFeedback(proposal.feedback || "")
    setIsDialogOpen(true)
  }

  return (
    <DashboardLayout requiredRole="supervisor">
      <Header title="Proposals" subtitle="Review and provide feedback on student proposals" />

      <div className="p-6 space-y-6">
        {myProposals.length > 0 ? (
          <div className="space-y-4">
            {myProposals.map((proposal) => {
              const project = projects.find((p) => p.id === proposal.projectId)
              const projectStudents = students.filter((s) => project?.studentIds.includes(s.id))
              const config = getStatusConfig(proposal.status)
              const Icon = config.icon

              return (
                <Card key={proposal.id} className="bg-card">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{proposal.title}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          By: {projectStudents.map((s) => s.name).join(", ")}
                        </p>
                      </div>
                      <Badge variant="outline" className={config.color}>
                        <Icon className="h-3 w-3 mr-1" />
                        {config.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">Problem Statement</p>
                      <p className="text-sm text-muted-foreground mt-1">{proposal.problemStatement}</p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">Objectives</p>
                        <ul className="mt-1 space-y-1">
                          {proposal.objectives.map((obj, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-primary">•</span>
                              {obj}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Expected Outcomes</p>
                        <ul className="mt-1 space-y-1">
                          {proposal.expectedOutcomes.map((outcome, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-primary">•</span>
                              {outcome}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">Scope</p>
                        <p className="text-sm text-muted-foreground mt-1">{proposal.scope}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Methodology</p>
                        <p className="text-sm text-muted-foreground mt-1">{proposal.methodology}</p>
                      </div>
                    </div>

                    {proposal.feedback && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm font-medium text-foreground">Your Feedback</p>
                        <p className="text-sm text-muted-foreground mt-1">{proposal.feedback}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <p className="text-sm text-muted-foreground">
                        Submitted: {proposal.submittedAt}
                        {proposal.reviewedAt && ` | Reviewed: ${proposal.reviewedAt}`}
                      </p>
                      {proposal.status === "pending" && (
                        <Button onClick={() => openReviewDialog(proposal)}>Review Proposal</Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="bg-card">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileText className="h-16 w-16 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium text-foreground">No Proposals</h3>
              <p className="mt-2 text-sm text-muted-foreground">Proposals from your students will appear here.</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Review Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Review Proposal</DialogTitle>
            <DialogDescription>Provide feedback and make a decision on this proposal.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Feedback</Label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Enter your feedback for the student..."
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => handleReview("approved")} className="flex-1 bg-green-600 hover:bg-green-700">
                <Check className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button
                onClick={() => handleReview("revision_required")}
                variant="outline"
                className="flex-1 border-yellow-500 text-yellow-500 hover:bg-yellow-500/10"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Revise
              </Button>
              <Button onClick={() => handleReview("rejected")} variant="destructive" className="flex-1">
                <X className="h-4 w-4 mr-2" />
                Reject
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
