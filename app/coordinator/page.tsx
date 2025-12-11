"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { StatCard } from "@/components/ui/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BarChart3, Users, GraduationCap, FolderOpen, TrendingUp, CheckCircle } from "lucide-react"
import type { Coordinator } from "@/lib/types"

export default function CoordinatorDashboard() {
  const { currentUser, students, supervisors, projects, evaluations, milestones } = useFYP()

  const coordinator = currentUser as Coordinator
  const deptStudents = students.filter((s) => s.department === coordinator?.department)
  const deptSupervisors = supervisors.filter((s) => s.department === coordinator?.department)
  const deptProjects = projects.filter((p) => {
    const projectStudents = students.filter((s) => p.studentIds.includes(s.id))
    return projectStudents.some((s) => s.department === coordinator?.department)
  })

  const completedProjects = deptProjects.filter((p) => p.status === "completed").length
  const activeProjects = deptProjects.filter((p) => p.status !== "completed").length

  const completedMilestones = milestones.filter((m) => m.status === "completed").length
  const progressPercentage = milestones.length > 0 ? (completedMilestones / milestones.length) * 100 : 0

  // Calculate average marks
  const allMarks = evaluations.reduce((acc, e) => acc + e.marks, 0)
  const allMaxMarks = evaluations.reduce((acc, e) => acc + e.maxMarks, 0)
  const avgPercentage = allMaxMarks > 0 ? (allMarks / allMaxMarks) * 100 : 0

  // Project status distribution
  const statusCounts = {
    proposal_pending: deptProjects.filter((p) => p.status === "proposal_pending").length,
    in_progress: deptProjects.filter((p) => p.status === "in_progress").length,
    mid_evaluation: deptProjects.filter((p) => p.status === "mid_evaluation").length,
    completed: deptProjects.filter((p) => p.status === "completed").length,
  }

  return (
    <DashboardLayout requiredRole="coordinator">
      <Header title={`${coordinator?.department} Overview`} subtitle="FYP Coordinator Dashboard" />

      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Department Students"
            value={deptStudents.length}
            icon={Users}
            description="Enrolled students"
          />
          <StatCard
            title="Supervisors"
            value={deptSupervisors.length}
            icon={GraduationCap}
            description="Faculty supervisors"
          />
          <StatCard
            title="Active Projects"
            value={activeProjects}
            icon={FolderOpen}
            description={`${completedProjects} completed`}
          />
          <StatCard
            title="Average Score"
            value={`${avgPercentage.toFixed(1)}%`}
            icon={TrendingUp}
            description="Across all evaluations"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Session Progress */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Session Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Overall Progress</span>
                  <span className="text-sm font-medium text-foreground">{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
              </div>

              <div className="space-y-3">
                {milestones.map((milestone) => {
                  const isComplete = milestone.status === "completed"
                  const isActive = milestone.status === "in_progress"
                  return (
                    <div key={milestone.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-2 w-2 rounded-full ${isComplete ? "bg-green-500" : isActive ? "bg-blue-500" : "bg-muted"}`}
                        />
                        <span className="text-sm text-foreground">{milestone.name}</span>
                      </div>
                      <Badge variant={isComplete ? "default" : isActive ? "outline" : "secondary"}>
                        {milestone.weightage}%
                      </Badge>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Project Distribution */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                Project Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(statusCounts).map(([status, count]) => {
                const percentage = deptProjects.length > 0 ? (count / deptProjects.length) * 100 : 0
                return (
                  <div key={status} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <StatusBadge status={status as any} />
                      <span className="text-sm font-medium text-foreground">{count}</span>
                    </div>
                    <Progress value={percentage} className="h-1.5" />
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        {/* Supervisor Workload */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Supervisor Workload</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {deptSupervisors.map((supervisor) => {
                const workload = (supervisor.currentStudents / supervisor.maxStudents) * 100
                return (
                  <div key={supervisor.id} className="p-4 rounded-lg border border-border">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {supervisor.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{supervisor.name}</p>
                        <p className="text-xs text-muted-foreground">{supervisor.designation}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Workload</span>
                        <span className="font-medium text-foreground">
                          {supervisor.currentStudents}/{supervisor.maxStudents}
                        </span>
                      </div>
                      <Progress value={workload} className="h-2" />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Projects */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Department Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {deptProjects.slice(0, 5).map((project) => {
                const projectStudents = students.filter((s) => project.studentIds.includes(s.id))
                const supervisor = supervisors.find((s) => s.id === project.supervisorId)
                return (
                  <div
                    key={project.id}
                    className="flex items-start justify-between p-4 rounded-lg border border-border"
                  >
                    <div className="space-y-1">
                      <p className="font-medium text-foreground">{project.title}</p>
                      <p className="text-sm text-muted-foreground">
                        Students: {projectStudents.map((s) => s.name).join(", ")}
                      </p>
                      <p className="text-sm text-muted-foreground">Supervisor: {supervisor?.name}</p>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
