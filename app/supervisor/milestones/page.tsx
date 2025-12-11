"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { StatusBadge } from "@/components/ui/status-badge"
import { Target, CheckCircle, Clock, AlertCircle } from "lucide-react"
import type { Supervisor } from "@/lib/types"

export default function SupervisorMilestonesPage() {
  const { currentUser, students, projects, milestones, evaluations } = useFYP()

  const supervisor = currentUser as Supervisor
  const myStudents = students.filter((s) => s.supervisorId === supervisor?.id)
  const myProjects = projects.filter((p) => p.supervisorId === supervisor?.id)

  // Get milestone completion status for each student
  const getStudentMilestoneStatus = (studentId: string, milestoneId: string) => {
    const evaluation = evaluations.find((e) => e.studentId === studentId && e.milestoneId === milestoneId)
    if (evaluation) {
      return {
        status: "completed" as const,
        marks: evaluation.marks,
        maxMarks: evaluation.maxMarks,
      }
    }
    const milestone = milestones.find((m) => m.id === milestoneId)
    if (milestone?.status === "in_progress") {
      return { status: "in_progress" as const, marks: 0, maxMarks: 0 }
    }
    return { status: "pending" as const, marks: 0, maxMarks: 0 }
  }

  const activeMilestones = milestones.filter((m) => m.status !== "pending")
  const completedCount = milestones.filter((m) => m.status === "completed").length
  const progressPercentage = milestones.length > 0 ? (completedCount / milestones.length) * 100 : 0

  return (
    <DashboardLayout requiredRole="supervisor">
      <Header title="Milestones & Grading" subtitle="Track student progress and grade milestones" />

      <div className="p-6 space-y-6">
        {/* Overview */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{milestones.length}</p>
                  <p className="text-sm text-muted-foreground">Total Milestones</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{completedCount}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Overall Progress</span>
                  <span className="font-medium text-foreground">{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Milestones Timeline */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Milestone Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {milestones.map((milestone, index) => {
                const isActive = milestone.status === "in_progress"
                const isComplete = milestone.status === "completed"
                return (
                  <div key={milestone.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          isComplete ? "bg-green-500" : isActive ? "bg-primary" : "bg-muted"
                        }`}
                      >
                        {isComplete ? (
                          <CheckCircle className="h-5 w-5 text-white" />
                        ) : (
                          <span className="text-sm font-medium text-foreground">{index + 1}</span>
                        )}
                      </div>
                      {index < milestones.length - 1 && (
                        <div className={`w-0.5 h-16 ${isComplete ? "bg-green-500" : "bg-muted"}`} />
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium text-foreground">{milestone.name}</h3>
                          <p className="text-sm text-muted-foreground">{milestone.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {milestone.startDate} - {milestone.endDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{milestone.weightage}%</Badge>
                          <StatusBadge status={milestone.status} />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Student Progress per Milestone */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Student Milestone Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Project</TableHead>
                  {activeMilestones.map((m) => (
                    <TableHead key={m.id} className="text-center">
                      {m.name.split(" ")[0]}
                    </TableHead>
                  ))}
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myStudents.map((student) => {
                  const project = myProjects.find((p) => p.studentIds.includes(student.id))
                  return (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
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
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-muted-foreground">
                        {project?.title || "No project"}
                      </TableCell>
                      {activeMilestones.map((milestone) => {
                        const status = getStudentMilestoneStatus(student.id, milestone.id)
                        return (
                          <TableCell key={milestone.id} className="text-center">
                            {status.status === "completed" ? (
                              <Badge className="bg-green-500/20 text-green-500">
                                {status.marks}/{status.maxMarks}
                              </Badge>
                            ) : status.status === "in_progress" ? (
                              <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                                Pending
                              </Badge>
                            ) : (
                              <Badge variant="secondary">-</Badge>
                            )}
                          </TableCell>
                        )
                      })}
                      <TableCell className="text-center">
                        <Button size="sm" variant="outline">
                          Grade
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Pending Evaluations Alert */}
        {activeMilestones.some((m) => m.status === "in_progress") && (
          <Card className="bg-yellow-500/5 border-yellow-500/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <AlertCircle className="h-6 w-6 text-yellow-500 shrink-0" />
                <div>
                  <h3 className="font-medium text-foreground">Pending Evaluations</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    You have students awaiting evaluation for the current milestone. Please complete grading before the
                    deadline.
                  </p>
                  <Button size="sm" className="mt-3">
                    Start Grading
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
