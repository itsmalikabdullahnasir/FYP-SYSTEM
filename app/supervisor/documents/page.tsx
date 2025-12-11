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
import { FileText, Check, X, RefreshCw, Clock, Download, FileDown } from "lucide-react"
import type { Supervisor, Document } from "@/lib/types"

const documentTypeLabels: Record<string, string> = {
  proposal: "Proposal Document",
  srs: "SRS Document",
  sds: "SDS Document",
  progress_report: "Progress Report",
  final_report: "Final Report",
  viva_presentation: "Viva Presentation",
}

export default function SupervisorDocumentsPage() {
  const { currentUser, documents, projects, students, reviewDocument, getProjectsBySupervisor } = useFYP()
  const { toast } = useToast()
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)
  const [feedback, setFeedback] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const supervisor = currentUser as Supervisor
  const myProjects = getProjectsBySupervisor(supervisor?.id || "")
  const myDocuments = documents.filter((d) => myProjects.some((p) => p.id === d.projectId))

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { color: string; icon: typeof Check; label: string }> = {
      pending_review: { color: "bg-blue-500/20 text-blue-500", icon: Clock, label: "Pending Review" },
      approved: { color: "bg-green-500/20 text-green-500", icon: Check, label: "Approved" },
      rejected: { color: "bg-red-500/20 text-red-500", icon: X, label: "Rejected" },
      revision_required: { color: "bg-yellow-500/20 text-yellow-500", icon: RefreshCw, label: "Revision Required" },
    }
    return configs[status] || configs.pending_review
  }

  const handleReview = (status: "approved" | "rejected" | "revision_required") => {
    if (!selectedDoc) return

    reviewDocument(selectedDoc.id, status, feedback)
    toast({
      title: "Document Reviewed",
      description: `The document has been ${status.replace("_", " ")}.`,
    })
    setIsDialogOpen(false)
    setSelectedDoc(null)
    setFeedback("")
  }

  const openReviewDialog = (doc: Document) => {
    setSelectedDoc(doc)
    setFeedback(doc.feedback || "")
    setIsDialogOpen(true)
  }

  const exportDocuments = () => {
    const exportData = myDocuments.map((doc) => {
      const project = projects.find((p) => p.id === doc.projectId)
      const uploader = students.find((s) => s.id === doc.uploadedBy)
      return {
        type: documentTypeLabels[doc.type] || doc.type,
        fileName: doc.fileName,
        project: project?.title || "Unknown",
        uploadedBy: uploader?.name || "Unknown",
        uploadedAt: doc.uploadedAt,
        version: doc.version,
        status: doc.status,
        feedback: doc.feedback || "",
      }
    })

    // Create CSV content
    const headers = ["Type", "File Name", "Project", "Uploaded By", "Uploaded At", "Version", "Status", "Feedback"]
    const csvContent = [
      headers.join(","),
      ...exportData.map((row) =>
        [
          `"${row.type}"`,
          `"${row.fileName}"`,
          `"${row.project}"`,
          `"${row.uploadedBy}"`,
          `"${row.uploadedAt}"`,
          row.version,
          `"${row.status}"`,
          `"${row.feedback.replace(/"/g, '""')}"`,
        ].join(","),
      ),
    ].join("\n")

    // Download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `documents-export-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)

    toast({ title: "Export Complete", description: "Documents exported successfully" })
  }

  const pendingDocs = myDocuments.filter((d) => d.status === "pending_review")
  const reviewedDocs = myDocuments.filter((d) => d.status !== "pending_review")

  return (
    <DashboardLayout requiredRole="supervisor">
      <Header title="Documents" subtitle="Review and provide feedback on student documents" />

      <div className="p-6 space-y-6">
        <div className="flex justify-end">
          <Button variant="outline" onClick={exportDocuments} disabled={myDocuments.length === 0}>
            <FileDown className="h-4 w-4 mr-2" />
            Export All
          </Button>
        </div>

        {/* Pending Documents */}
        {pendingDocs.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Pending Review ({pendingDocs.length})</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {pendingDocs.map((doc) => {
                const project = projects.find((p) => p.id === doc.projectId)
                const uploader = students.find((s) => s.id === doc.uploadedBy)
                const config = getStatusConfig(doc.status)
                const Icon = config.icon

                return (
                  <Card key={doc.id} className="bg-card border-primary/20">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-base">{documentTypeLabels[doc.type]}</CardTitle>
                            <p className="text-sm text-muted-foreground">{doc.fileName}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className={config.color}>
                          <Icon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Project: </span>
                        <span className="text-foreground">{project?.title}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Uploaded by: </span>
                        <span className="text-foreground">{uploader?.name}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          Version {doc.version} | {doc.uploadedAt}
                        </span>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Button>
                          <Button size="sm" onClick={() => openReviewDialog(doc)}>
                            Review
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )}

        {/* Reviewed Documents */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Reviewed Documents ({reviewedDocs.length})</h2>
          {reviewedDocs.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reviewedDocs.map((doc) => {
                const project = projects.find((p) => p.id === doc.projectId)
                const config = getStatusConfig(doc.status)
                const Icon = config.icon

                return (
                  <Card key={doc.id} className="bg-card">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium text-foreground text-sm">{documentTypeLabels[doc.type]}</p>
                            <p className="text-xs text-muted-foreground">{project?.title}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className={config.color}>
                          <Icon className="h-3 w-3" />
                        </Badge>
                      </div>
                      {doc.feedback && (
                        <p className="mt-3 text-xs text-muted-foreground line-clamp-2">{doc.feedback}</p>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card className="bg-card">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">No reviewed documents yet</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Review Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Review Document</DialogTitle>
            <DialogDescription>Provide feedback and make a decision on this document.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Feedback</Label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Enter your feedback..."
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
