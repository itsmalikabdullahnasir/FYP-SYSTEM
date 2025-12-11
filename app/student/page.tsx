"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { ProgressTimeline } from "@/components/ui/progress-timeline"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { FileText, Upload, ClipboardCheck, Calendar, Clock, User } from "lucide-react"
import type { Student } from "@/lib/types"

export default function StudentDashboard() {
  const { currentUser, getProjectsByStudent, getStudentEvaluations, milestones, documents, proposals } = useFYP()

  const student = currentUser as Student
  const project = getProjectsByStudent(student?.id || "")
  const evaluations = getStudentEvaluations(student?.id || "")
  const projectDocuments = documents.filter((d) => d.projectId === project?.id)
  const projectProposal = proposals.find((p) => p.projectId === project?.id)

  // Calculate progress
  const totalMilestones = milestones.length
  const completedMilestones = milestones.filter((m) => m.status === "completed").length
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0

  // Calculate total marks
  const totalMarks = evaluations.reduce((acc, e) => acc + e.marks, 0)
  const maxPossibleMarks = evaluations.reduce((acc, e) => acc + e.maxMarks, 0)

  const timelineItems = milestones.map((m) => ({
    id: m.id,
    title: m.name,
    description: m.description,
    date: `${m.startDate} - ${m.endDate}`,
    status: m.status,
  }))

  const currentMilestone = milestones.find((m) => m.status === "in_progress")

  return (
    <DashboardLayout requiredRole="student">
      <Header title={`Welcome, ${student?.name}`} subtitle="Student Dashboard - Track your FYP progress" />

      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Project Status"
            value={project ? "Active" : "Not Assigned"}
            icon={FileText}
            description={project?.title?.slice(0, 30) + "..." || "No project yet"}
          />
          <StatCard
            title="Documents Submitted"
            value={projectDocuments.length}
            icon={Upload}
            description={`${projectDocuments.filter((d) => d.status === "approved").length} approved`}
          />
          <StatCard
            title="Current Marks"
            value={maxPossibleMarks > 0 ? `${totalMarks}/${maxPossibleMarks}` : "-"}
            icon={ClipboardCheck}
            description={evaluations.length > 0 ? `${evaluations.length} evaluations completed` : "No evaluations yet"}
          />
          <StatCard
            title="Current Milestone"
            value={currentMilestone?.name || "None"}
            icon={Calendar}
            description={currentMilestone ? `Ends: ${currentMilestone.endDate}` : "All milestones complete"}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Project Overview */}
          <Card className="lg:col-span-2 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Project Overview</span>
                {project && <StatusBadge status={project.status} />}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {project ? (
                <>
                  <div>
                    <h3 className="font-medium text-foreground">{project.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Domain</p>
                      <p className="font-medium text-foreground">{project.domain}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Session</p>
                      <p className="font-medium text-foreground">
                        {project.session.replace("-", " ").replace("session", "Session")}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Technologies</p>
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted-foreground">Overall Progress</p>
                      <span className="text-sm font-medium text-foreground">{Math.round(progressPercentage)}%</span>
                    </div>
                    <Progress value={progressPercentage} className="h-2" />
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">No project assigned yet</p>
                  <p className="text-sm text-muted-foreground">Contact your department for project allocation</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Supervisor Info */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle>Supervisor</CardTitle>
            </CardHeader>
            <CardContent>
              {student?.supervisorId ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Dr. Hassan Ali</p>
                      <p className="text-sm text-muted-foreground">Associate Professor</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Mon, Wed 2:00 PM - 4:00 PM</span>
                    </div>
                    <p className="text-muted-foreground">Specialization: Machine Learning, Data Science</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <User className="h-10 w-10 mx-auto text-muted-foreground" />
                  <p className="mt-2 text-muted-foreground">No supervisor assigned</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Milestones Timeline */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Milestones Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressTimeline items={timelineItems} />
          </CardContent>
        </Card>

        {/* Recent Evaluations */}
        {evaluations.length > 0 && (
          <Card className="bg-card">
            <CardHeader>
              <CardTitle>Recent Evaluations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {evaluations.slice(0, 3).map((evaluation) => {
                  const milestone = milestones.find((m) => m.id === evaluation.milestoneId)
                  return (
                    <div
                      key={evaluation.id}
                      className="flex items-center justify-between rounded-lg border border-border p-4"
                    >
                      <div>
                        <p className="font-medium text-foreground">{milestone?.name || evaluation.phase}</p>
                        <p className="text-sm text-muted-foreground">{evaluation.comments.slice(0, 50)}...</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">
                          {evaluation.marks}/{evaluation.maxMarks}
                        </p>
                        <p className="text-xs text-muted-foreground">{evaluation.evaluatedAt}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
