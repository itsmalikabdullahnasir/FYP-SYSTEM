"use client"

import type React from "react"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { FileText, Plus, X, Check, Clock, AlertCircle } from "lucide-react"
import type { Student } from "@/lib/types"

export default function ProposalPage() {
  const { currentUser, proposals, getProjectsByStudent, submitProposal } = useFYP()
  const { toast } = useToast()

  const student = currentUser as Student
  const project = getProjectsByStudent(student?.id || "")
  const existingProposal = proposals.find((p) => p.projectId === project?.id)

  const [formData, setFormData] = useState({
    title: existingProposal?.title || project?.title || "",
    problemStatement: existingProposal?.problemStatement || "",
    objectives: existingProposal?.objectives || [""],
    scope: existingProposal?.scope || "",
    methodology: existingProposal?.methodology || "",
    expectedOutcomes: existingProposal?.expectedOutcomes || [""],
    timeline: existingProposal?.timeline || "",
  })

  const handleAddItem = (field: "objectives" | "expectedOutcomes") => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], ""],
    }))
  }

  const handleRemoveItem = (field: "objectives" | "expectedOutcomes", index: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }))
  }

  const handleItemChange = (field: "objectives" | "expectedOutcomes", index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!project) {
      toast({
        title: "Error",
        description: "No project assigned. Please contact your department.",
        variant: "destructive",
      })
      return
    }

    submitProposal({
      projectId: project.id,
      ...formData,
      objectives: formData.objectives.filter((o) => o.trim() !== ""),
      expectedOutcomes: formData.expectedOutcomes.filter((o) => o.trim() !== ""),
    })

    toast({
      title: "Proposal Submitted",
      description: "Your proposal has been submitted for review.",
    })
  }

  const getStatusIcon = () => {
    if (!existingProposal) return null
    switch (existingProposal.status) {
      case "approved":
        return <Check className="h-5 w-5 text-green-500" />
      case "rejected":
        return <X className="h-5 w-5 text-red-500" />
      case "revision_required":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      default:
        return <Clock className="h-5 w-5 text-blue-500" />
    }
  }

  const getStatusBadge = () => {
    if (!existingProposal) return null
    const configs: Record<string, { label: string; className: string }> = {
      pending: { label: "Pending Review", className: "bg-blue-500/20 text-blue-500" },
      approved: { label: "Approved", className: "bg-green-500/20 text-green-500" },
      rejected: { label: "Rejected", className: "bg-red-500/20 text-red-500" },
      revision_required: { label: "Revision Required", className: "bg-yellow-500/20 text-yellow-500" },
    }
    const config = configs[existingProposal.status]
    return (
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
    )
  }

  return (
    <DashboardLayout requiredRole="student">
      <Header title="Submit Proposal" subtitle="Create and submit your project proposal for review" />

      <div className="p-6 space-y-6">
        {/* Existing Proposal Status */}
        {existingProposal && (
          <Card className="bg-card border-primary/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {getStatusIcon()}
                  Proposal Status
                </CardTitle>
                {getStatusBadge()}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Submitted on</p>
                  <p className="font-medium text-foreground">{existingProposal.submittedAt}</p>
                </div>
                {existingProposal.feedback && (
                  <div>
                    <p className="text-sm text-muted-foreground">Supervisor Feedback</p>
                    <p className="font-medium text-foreground">{existingProposal.feedback}</p>
                  </div>
                )}
                {existingProposal.reviewedAt && (
                  <div>
                    <p className="text-sm text-muted-foreground">Reviewed on</p>
                    <p className="font-medium text-foreground">{existingProposal.reviewedAt}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Proposal Form */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {existingProposal ? "Update Proposal" : "New Proposal"}
            </CardTitle>
            <CardDescription>Fill in all required fields to submit your project proposal</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Project Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter your project title"
                  required
                />
              </div>

              {/* Problem Statement */}
              <div className="space-y-2">
                <Label htmlFor="problemStatement">Problem Statement</Label>
                <Textarea
                  id="problemStatement"
                  value={formData.problemStatement}
                  onChange={(e) => setFormData((prev) => ({ ...prev, problemStatement: e.target.value }))}
                  placeholder="Describe the problem your project aims to solve"
                  rows={4}
                  required
                />
              </div>

              {/* Objectives */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Objectives</Label>
                  <Button type="button" variant="ghost" size="sm" onClick={() => handleAddItem("objectives")}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.objectives.map((objective, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={objective}
                        onChange={(e) => handleItemChange("objectives", index, e.target.value)}
                        placeholder={`Objective ${index + 1}`}
                        required
                      />
                      {formData.objectives.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem("objectives", index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Scope */}
              <div className="space-y-2">
                <Label htmlFor="scope">Project Scope</Label>
                <Textarea
                  id="scope"
                  value={formData.scope}
                  onChange={(e) => setFormData((prev) => ({ ...prev, scope: e.target.value }))}
                  placeholder="Define the boundaries and limitations of your project"
                  rows={3}
                  required
                />
              </div>

              {/* Methodology */}
              <div className="space-y-2">
                <Label htmlFor="methodology">Methodology</Label>
                <Textarea
                  id="methodology"
                  value={formData.methodology}
                  onChange={(e) => setFormData((prev) => ({ ...prev, methodology: e.target.value }))}
                  placeholder="Describe the methodology you will follow"
                  rows={3}
                  required
                />
              </div>

              {/* Expected Outcomes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Expected Outcomes</Label>
                  <Button type="button" variant="ghost" size="sm" onClick={() => handleAddItem("expectedOutcomes")}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.expectedOutcomes.map((outcome, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={outcome}
                        onChange={(e) => handleItemChange("expectedOutcomes", index, e.target.value)}
                        placeholder={`Outcome ${index + 1}`}
                        required
                      />
                      {formData.expectedOutcomes.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem("expectedOutcomes", index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div className="space-y-2">
                <Label htmlFor="timeline">Project Timeline</Label>
                <Input
                  id="timeline"
                  value={formData.timeline}
                  onChange={(e) => setFormData((prev) => ({ ...prev, timeline: e.target.value }))}
                  placeholder="e.g., 4 months - September 2024 to January 2025"
                  required
                />
              </div>

              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline">
                  Save Draft
                </Button>
                <Button type="submit" disabled={existingProposal?.status === "approved"}>
                  {existingProposal ? "Resubmit Proposal" : "Submit Proposal"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
