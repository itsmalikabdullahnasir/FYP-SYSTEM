"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BarChart3, TrendingUp, Users, Award } from "lucide-react"
import type { Coordinator } from "@/lib/types"

export default function CoordinatorOverviewPage() {
  const { currentUser, students, supervisors, projects, evaluations, milestones } = useFYP()

  const coordinator = currentUser as Coordinator
  const deptStudents = students.filter((s) => s.department === coordinator?.department)
  const deptSupervisors = supervisors.filter((s) => s.department === coordinator?.department)

  // Calculate phase-wise statistics
  const phaseStats = milestones.map((milestone) => {
    const phaseEvals = evaluations.filter((e) => e.milestoneId === milestone.id)
    const totalMarks = phaseEvals.reduce((acc, e) => acc + e.marks, 0)
    const maxMarks = phaseEvals.reduce((acc, e) => acc + e.maxMarks, 0)
    const avgPercentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0
    return {
      ...milestone,
      evaluationCount: phaseEvals.length,
      avgPercentage,
    }
  })

  // Supervisor performance
  const supervisorStats = deptSupervisors.map((supervisor) => {
    const supervisorProjects = projects.filter((p) => p.supervisorId === supervisor.id)
    const supervisorEvals = evaluations.filter((e) => e.evaluatorId === supervisor.id)
    const avgMarks =
      supervisorEvals.length > 0
        ? supervisorEvals.reduce((acc, e) => acc + (e.marks / e.maxMarks) * 100, 0) / supervisorEvals.length
        : 0
    return {
      ...supervisor,
      projectCount: supervisorProjects.length,
      evaluationCount: supervisorEvals.length,
      avgMarks,
    }
  })

  return (
    <DashboardLayout requiredRole="coordinator">
      <Header title="Department Overview" subtitle="Comprehensive statistics and analytics" />

      <div className="p-6 space-y-6">
        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Students</p>
                  <p className="text-2xl font-bold text-foreground">{deptStudents.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-accent/10">
                  <Award className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Supervisors</p>
                  <p className="text-2xl font-bold text-foreground">{deptSupervisors.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-blue-500/10">
                  <BarChart3 className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Evaluations</p>
                  <p className="text-2xl font-bold text-foreground">{evaluations.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-green-500/10">
                  <TrendingUp className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Completion Rate</p>
                  <p className="text-2xl font-bold text-foreground">
                    {milestones.length > 0
                      ? Math.round(
                          (milestones.filter((m) => m.status === "completed").length / milestones.length) * 100,
                        )
                      : 0}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Phase-wise Performance */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Phase-wise Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {phaseStats.map((phase) => (
                <div key={phase.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">{phase.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {phase.evaluationCount} evaluations • Weightage: {phase.weightage}%
                      </p>
                    </div>
                    <span className="text-lg font-bold text-foreground">{phase.avgPercentage.toFixed(1)}%</span>
                  </div>
                  <Progress value={phase.avgPercentage} className="h-3" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Supervisor Performance */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Supervisor Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {supervisorStats.map((supervisor) => (
                <div key={supervisor.id} className="p-4 rounded-lg border border-border">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="font-medium text-primary">
                        {supervisor.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{supervisor.name}</p>
                      <p className="text-sm text-muted-foreground">{supervisor.designation}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-foreground">{supervisor.projectCount}</p>
                      <p className="text-xs text-muted-foreground">Projects</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{supervisor.evaluationCount}</p>
                      <p className="text-xs text-muted-foreground">Evaluations</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{supervisor.avgMarks.toFixed(0)}%</p>
                      <p className="text-xs text-muted-foreground">Avg Score</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
