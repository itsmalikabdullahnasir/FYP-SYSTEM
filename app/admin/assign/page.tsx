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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Users, UserCog, Check, Loader2 } from "lucide-react"

export default function AdminAssignPage() {
  const { students, supervisors, projects, assignSupervisor, getUnassignedStudents, refreshData } = useFYP()
  const { toast } = useToast()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<string>("")
  const [selectedSupervisor, setSelectedSupervisor] = useState<string>("")
  const [projectTitle, setProjectTitle] = useState("")

  const unassignedStudents = getUnassignedStudents()
  const availableSupervisors = supervisors.filter((s) => s.currentStudents < s.maxStudents)

  const handleAssign = async () => {
    if (!selectedStudent || !selectedSupervisor) {
      toast({
        title: "Error",
        description: "Please select both student and supervisor",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    try {
      const student = students.find((s) => s.id === selectedStudent)
      await assignSupervisor(selectedStudent, selectedSupervisor, projectTitle || `${student?.name}'s FYP Project`)

      toast({
        title: "Assignment Successful",
        description: `${student?.name} has been assigned to the supervisor.`,
      })

      await refreshData()
      setIsDialogOpen(false)
      setSelectedStudent("")
      setSelectedSupervisor("")
      setProjectTitle("")
    } catch (error) {
      console.error("Assignment error:", error)
      toast({
        title: "Assignment Failed",
        description: error instanceof Error ? error.message : "Failed to assign supervisor. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const assignedStudents = students.filter((s) => s.supervisorId)

  return (
    <DashboardLayout requiredRole="admin">
      <Header title="Supervisor Assignment" subtitle="Assign supervisors to students" />

      <div className="p-6 space-y-6">
        <div className="flex justify-end">
          <Button
            onClick={() => setIsDialogOpen(true)}
            disabled={unassignedStudents.length === 0 || availableSupervisors.length === 0}
          >
            <UserCog className="h-4 w-4 mr-2" />
            Assign Supervisor
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Unassigned Students */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Unassigned Students
                </span>
                <Badge variant="destructive">{unassignedStudents.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {unassignedStudents.length > 0 ? (
                <div className="space-y-3">
                  {unassignedStudents.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium text-primary">
                            {student.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{student.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {student.rollNumber} • {student.department}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedStudent(student.id)
                          setIsDialogOpen(true)
                        }}
                      >
                        Assign
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Check className="h-12 w-12 mx-auto text-green-500" />
                  <p className="mt-4 text-muted-foreground">All students are assigned!</p>
                  <p className="text-sm text-muted-foreground mt-1">Add new students from User Management.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Available Supervisors */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <UserCog className="h-5 w-5 text-primary" />
                  Available Supervisors
                </span>
                <Badge>{availableSupervisors.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {availableSupervisors.length > 0 ? (
                <div className="space-y-3">
                  {availableSupervisors.map((supervisor) => {
                    const available = supervisor.maxStudents - supervisor.currentStudents
                    const specs = Array.isArray(supervisor.specialization)
                      ? supervisor.specialization
                      : [supervisor.specialization]
                    return (
                      <div key={supervisor.id} className="p-4 rounded-lg border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary">
                                {supervisor.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{supervisor.name}</p>
                              <p className="text-sm text-muted-foreground">{supervisor.designation || "Lecturer"}</p>
                            </div>
                          </div>
                          <Badge variant="outline">{available} slots</Badge>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {specs.map((spec, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">No supervisors available</p>
                  <p className="text-sm text-muted-foreground mt-1">Add supervisors from User Management.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Assigned List */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Current Assignments ({assignedStudents.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {assignedStudents.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {assignedStudents.map((student) => {
                  const supervisor = supervisors.find((s) => s.id === student.supervisorId)
                  const project = projects.find((p) => p.studentIds?.includes(student.id))
                  return (
                    <div key={student.id} className="p-4 rounded-lg border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-medium text-primary">
                            {student.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm">{student.name}</p>
                          <p className="text-xs text-muted-foreground">{student.rollNumber}</p>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <p>Supervisor: {supervisor?.name || "Unknown"}</p>
                        {project && <p className="truncate">Project: {project.title}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No assignments yet. Assign supervisors to students above.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assignment Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Supervisor</DialogTitle>
            <DialogDescription>Select a supervisor to assign to the student.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Student</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent>
                  {unassignedStudents.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name} ({student.rollNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Supervisor</Label>
              <Select value={selectedSupervisor} onValueChange={setSelectedSupervisor}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a supervisor" />
                </SelectTrigger>
                <SelectContent>
                  {availableSupervisors.map((supervisor) => (
                    <SelectItem key={supervisor.id} value={supervisor.id}>
                      {supervisor.name} ({supervisor.maxStudents - supervisor.currentStudents} slots)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Project Title (Optional)</Label>
              <Input
                placeholder="Enter project title"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1" disabled={isLoading}>
              Cancel
            </Button>
            <Button onClick={handleAssign} className="flex-1" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
