"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { ClipboardCheck, Plus, Award } from "lucide-react"
import type { Supervisor, EvaluationPhase } from "@/lib/types"

export default function SupervisorEvaluationsPage() {
  const { currentUser, projects, students, evaluations, milestones, submitEvaluation, getProjectsBySupervisor } =
    useFYP()
  const { toast } = useToast()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState("")
  const [selectedPhase, setSelectedPhase] = useState<EvaluationPhase | "">("")
  const [marks, setMarks] = useState("")
  const [comments, setComments] = useState("")
  const [recommendations, setRecommendations] = useState("")

  const supervisor = currentUser as Supervisor
  const myProjects = getProjectsBySupervisor(supervisor?.id || "")
  const myEvaluations = evaluations.filter((e) => e.evaluatorId === supervisor?.id)

  const phases: { value: EvaluationPhase; label: string; maxMarks: number }[] = [
    { value: "proposal_defense", label: "Proposal Defense", maxMarks: 10 },
    { value: "mid_term", label: "Mid-Term Evaluation", maxMarks: 30 },
    { value: "final_evaluation", label: "Final Evaluation", maxMarks: 40 },
    { value: "viva", label: "Viva Voce", maxMarks: 20 },
  ]

  const handleSubmitEvaluation = () => {
    if (!selectedProjectId || !selectedPhase || !marks) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const phase = phases.find((p) => p.value === selectedPhase)
    const milestone = milestones.find((m) => m.phase === selectedPhase)

    submitEvaluation({
      projectId: selectedProjectId,
      milestoneId: milestone?.id || "",
      phase: selectedPhase,
      evaluatorId: supervisor.id,
      marks: Number.parseFloat(marks),
      maxMarks: phase?.maxMarks || 0,
      rubricScores: [],
      comments,
      recommendations,
    })

    toast({
      title: "Evaluation Submitted",
      description: "The evaluation has been recorded successfully.",
    })

    setIsDialogOpen(false)
    setSelectedProjectId("")
    setSelectedPhase("")
    setMarks("")
    setComments("")
    setRecommendations("")
  }

  return (
    <DashboardLayout requiredRole="supervisor">
      <Header title="Evaluations" subtitle="Submit and manage student evaluations" />

      <div className="p-6 space-y-6">
        <div className="flex justify-end">
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Evaluation
          </Button>
        </div>

        {/* Evaluation Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          {phases.map((phase) => {
            const phaseEvals = myEvaluations.filter((e) => e.phase === phase.value)
            return (
              <Card key={phase.value} className="bg-card">
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">{phase.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{phaseEvals.length}</p>
                  <p className="text-xs text-muted-foreground">evaluations completed</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Recent Evaluations */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Recent Evaluations</CardTitle>
          </CardHeader>
          <CardContent>
            {myEvaluations.length > 0 ? (
              <div className="space-y-4">
                {myEvaluations.slice(0, 10).map((evaluation) => {
                  const project = projects.find((p) => p.id === evaluation.projectId)
                  const projectStudents = students.filter((s) => project?.studentIds.includes(s.id))
                  const phase = phases.find((p) => p.value === evaluation.phase)
                  const percentage = (evaluation.marks / evaluation.maxMarks) * 100

                  return (
                    <div
                      key={evaluation.id}
                      className="flex items-start justify-between p-4 rounded-lg border border-border"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">{project?.title}</p>
                        <p className="text-sm text-muted-foreground">{projectStudents.map((s) => s.name).join(", ")}</p>
                        <Badge variant="outline">{phase?.label}</Badge>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <Award
                            className={`h-5 w-5 ${percentage >= 80 ? "text-green-500" : percentage >= 60 ? "text-yellow-500" : "text-red-500"}`}
                          />
                          <span className="text-lg font-bold text-foreground">
                            {evaluation.marks}/{evaluation.maxMarks}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{evaluation.evaluatedAt}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <ClipboardCheck className="h-12 w-12 mx-auto text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">No evaluations submitted yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* New Evaluation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New Evaluation</DialogTitle>
            <DialogDescription>Submit an evaluation for a student project.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Project</Label>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent>
                  {myProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Evaluation Phase</Label>
              <Select value={selectedPhase} onValueChange={(v) => setSelectedPhase(v as EvaluationPhase)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select phase" />
                </SelectTrigger>
                <SelectContent>
                  {phases.map((phase) => (
                    <SelectItem key={phase.value} value={phase.value}>
                      {phase.label} (Max: {phase.maxMarks})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Marks</Label>
              <Input
                type="number"
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
                placeholder="Enter marks"
                max={phases.find((p) => p.value === selectedPhase)?.maxMarks}
                min={0}
              />
              {selectedPhase && (
                <p className="text-xs text-muted-foreground">
                  Maximum: {phases.find((p) => p.value === selectedPhase)?.maxMarks}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Comments</Label>
              <Textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Enter evaluation comments"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Recommendations (Optional)</Label>
              <Textarea
                value={recommendations}
                onChange={(e) => setRecommendations(e.target.value)}
                placeholder="Enter recommendations for improvement"
                rows={2}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSubmitEvaluation} className="flex-1">
              Submit Evaluation
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
