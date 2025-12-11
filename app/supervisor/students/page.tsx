"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Users, Mail, Calendar } from "lucide-react"
import type { Supervisor } from "@/lib/types"

export default function SupervisorStudentsPage() {
  const { currentUser, students, projects, evaluations, milestones } = useFYP()

  const supervisor = currentUser as Supervisor
  const myStudents = students.filter((s) => s.supervisorId === supervisor?.id)

  const completedMilestones = milestones.filter((m) => m.status === "completed").length
  const progressPercentage = milestones.length > 0 ? (completedMilestones / milestones.length) * 100 : 0

  return (
    <DashboardLayout requiredRole="supervisor">
      <Header title="My Students" subtitle="View and manage your assigned students" />

      <div className="p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-card">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold text-foreground">{myStudents.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-accent/10">
                <Calendar className="h-6 w-6 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Available Slots</p>
                <p className="text-2xl font-bold text-foreground">
                  {supervisor?.maxStudents - supervisor?.currentStudents}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-2">Average Progress</p>
              <Progress value={progressPercentage} className="h-2" />
              <p className="text-sm font-medium text-foreground mt-2">{Math.round(progressPercentage)}%</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {myStudents.map((student) => {
            const project = projects.find((p) => p.id === student.projectId)
            const studentEvals = evaluations.filter((e) => e.projectId === student.projectId)
            const totalMarks = studentEvals.reduce((acc, e) => acc + e.marks, 0)
            const maxMarks = studentEvals.reduce((acc, e) => acc + e.maxMarks, 0)

            return (
              <Card key={student.id} className="bg-card">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-medium text-primary">
                          {student.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <div>
                        <CardTitle className="text-base">{student.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{student.rollNumber}</p>
                      </div>
                    </div>
                    {project && <StatusBadge status={project.status} />}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {student.email}
                  </div>

                  {project && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-sm font-medium text-foreground">{project.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{project.domain}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {project.technologies.slice(0, 3).map((tech) => (
                          <Badge key={tech} variant="secondary" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="text-sm text-muted-foreground">Current Marks</span>
                    <span className="font-medium text-foreground">
                      {maxMarks > 0 ? `${totalMarks}/${maxMarks}` : "No evaluations"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )
          })}

          {myStudents.length === 0 && (
            <Card className="bg-card md:col-span-2">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Users className="h-16 w-16 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium text-foreground">No Students Assigned</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Students will appear here once assigned by the admin.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
