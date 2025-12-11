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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Calendar, Plus, Check, Clock, Play, AlertCircle } from "lucide-react"

export default function AdminMilestonesPage() {
  const { milestones, sessions, createMilestone } = useFYP()
  const { toast } = useToast()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    weightage: "",
  })

  const activeSession = sessions.find((s) => s.isActive)

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { icon: typeof Check; color: string; bgColor: string; label: string }> = {
      completed: { icon: Check, color: "text-green-500", bgColor: "bg-green-500/10", label: "Completed" },
      in_progress: { icon: Play, color: "text-blue-500", bgColor: "bg-blue-500/10", label: "In Progress" },
      upcoming: { icon: Clock, color: "text-muted-foreground", bgColor: "bg-muted", label: "Upcoming" },
      overdue: { icon: AlertCircle, color: "text-red-500", bgColor: "bg-red-500/10", label: "Overdue" },
    }
    return configs[status] || configs.upcoming
  }

  const handleCreateMilestone = () => {
    if (!formData.name || !formData.startDate || !formData.endDate || !formData.weightage) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    createMilestone({
      sessionId: activeSession?.id || "",
      name: formData.name,
      description: formData.description,
      phase: "proposal_defense",
      startDate: formData.startDate,
      endDate: formData.endDate,
      weightage: Number.parseInt(formData.weightage),
      status: "upcoming",
      deliverables: [],
    })

    toast({
      title: "Milestone Created",
      description: "The milestone has been created successfully.",
    })

    setIsDialogOpen(false)
    setFormData({ name: "", description: "", startDate: "", endDate: "", weightage: "" })
  }

  return (
    <DashboardLayout requiredRole="admin">
      <Header title="Milestones" subtitle="Configure evaluation milestones and deadlines" />

      <div className="p-6 space-y-6">
        <div className="flex justify-end">
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Milestone
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {milestones.map((milestone) => {
            const config = getStatusConfig(milestone.status)
            const Icon = config.icon

            return (
              <Card key={milestone.id} className="bg-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${config.bgColor}`}>
                        <Icon className={`h-5 w-5 ${config.color}`} />
                      </div>
                      {milestone.name}
                    </CardTitle>
                    <Badge variant="outline" className={config.color}>
                      {config.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{milestone.description}</p>

                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {milestone.startDate} - {milestone.endDate}
                    </div>
                    <Badge variant="secondary">Weightage: {milestone.weightage}%</Badge>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Deliverables</p>
                    <ul className="space-y-1">
                      {milestone.deliverables.map((deliverable, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                          {deliverable}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Create Milestone Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Milestone</DialogTitle>
            <DialogDescription>Add a new evaluation milestone to the current session.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Milestone Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Mid-Term Evaluation"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Describe the milestone requirements"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData((prev) => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData((prev) => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Weightage (%)</Label>
              <Input
                type="number"
                value={formData.weightage}
                onChange={(e) => setFormData((prev) => ({ ...prev, weightage: e.target.value }))}
                placeholder="e.g., 30"
                min={0}
                max={100}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleCreateMilestone} className="flex-1">
              Create Milestone
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
