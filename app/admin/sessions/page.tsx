"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Calendar, Clock, Plus, Check, Play, Edit, Trash2 } from "lucide-react"
import type { Session } from "@/lib/types"

export default function AdminSessionsPage() {
  const { sessions, milestones, createSession, updateSession, deleteSession } = useFYP()
  const { toast } = useToast()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    year: new Date().getFullYear(),
    semester: "Fall" as "Spring" | "Fall",
    startDate: "",
    endDate: "",
    isActive: false,
    milestones: [] as string[],
  })

  const resetForm = () => {
    setFormData({
      name: "",
      year: new Date().getFullYear(),
      semester: "Fall",
      startDate: "",
      endDate: "",
      isActive: false,
      milestones: [],
    })
    setSelectedSession(null)
    setIsEditMode(false)
  }

  const openAddDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (session: Session) => {
    setSelectedSession(session)
    setFormData({
      name: session.name,
      year: session.year,
      semester: session.semester,
      startDate: session.startDate,
      endDate: session.endDate,
      isActive: session.isActive,
      milestones: session.milestones,
    })
    setIsEditMode(true)
    setIsDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.name || !formData.startDate || !formData.endDate) {
      toast({ title: "Error", description: "Please fill in all required fields", variant: "destructive" })
      return
    }

    if (isEditMode && selectedSession) {
      await updateSession(selectedSession.id, formData)
      toast({ title: "Success", description: "Session updated successfully" })
    } else {
      const result = await createSession(formData)
      if (result.success) {
        toast({ title: "Success", description: "Session created successfully" })
      } else {
        toast({ title: "Error", description: result.error || "Failed to create session", variant: "destructive" })
      }
    }

    setIsDialogOpen(false)
    resetForm()
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this session?")) {
      await deleteSession(id)
      toast({ title: "Success", description: "Session deleted successfully" })
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <Check className="h-4 w-4 text-green-500" />
      case "in_progress":
        return <Play className="h-4 w-4 text-blue-500" />
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <DashboardLayout requiredRole="admin">
      <Header title="Session Management" subtitle="Manage academic sessions and milestones" />

      <div className="p-6 space-y-6">
        <div className="flex justify-end">
          <Button onClick={openAddDialog}>
            <Plus className="h-4 w-4 mr-2" />
            New Session
          </Button>
        </div>

        {/* Sessions */}
        <div className="space-y-4">
          {sessions.length === 0 ? (
            <Card className="bg-card">
              <CardContent className="py-8 text-center text-muted-foreground">
                No sessions found. Create your first academic session.
              </CardContent>
            </Card>
          ) : (
            sessions.map((session) => {
              const sessionMilestones = milestones.filter((m) => m.sessionId === session.id)
              return (
                <Card key={session.id} className={`bg-card ${session.isActive ? "border-primary" : ""}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-primary" />
                        {session.name}
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge variant={session.isActive ? "default" : "secondary"}>
                          {session.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(session)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(session.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Year: {session.year}</span>
                      <span>•</span>
                      <span>Semester: {session.semester}</span>
                      <span>•</span>
                      <span>
                        {session.startDate} to {session.endDate}
                      </span>
                    </div>

                    {sessionMilestones.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-foreground mb-3">Milestones</p>
                        <div className="grid gap-2 md:grid-cols-2">
                          {sessionMilestones.map((milestone) => (
                            <div
                              key={milestone.id}
                              className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                            >
                              <div className="flex items-center gap-2">
                                {getStatusIcon(milestone.status)}
                                <div>
                                  <p className="text-sm font-medium text-foreground">{milestone.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {milestone.startDate} - {milestone.endDate}
                                  </p>
                                </div>
                              </div>
                              <Badge variant="outline">{milestone.weightage}%</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Session" : "Create New Session"}</DialogTitle>
            <DialogDescription>
              {isEditMode ? "Update the academic session details" : "Create a new academic session"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Session Name</Label>
              <Input
                placeholder="e.g., Fall 2024 - FYP Session"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid gap-4 grid-cols-2">
              <div className="space-y-2">
                <Label>Year</Label>
                <Input
                  type="number"
                  value={formData.year}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      year: Number.parseInt(e.target.value) || new Date().getFullYear(),
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Semester</Label>
                <Select
                  value={formData.semester}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, semester: v as "Spring" | "Fall" }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fall">Fall</SelectItem>
                    <SelectItem value="Spring">Spring</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 grid-cols-2">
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

            <div className="flex items-center justify-between">
              <Label>Set as Active Session</Label>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isActive: checked }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>{isEditMode ? "Update" : "Create"} Session</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
