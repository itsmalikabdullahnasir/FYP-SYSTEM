"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { FileText, Users, User, Code } from "lucide-react"
import type { Student } from "@/lib/types"

export default function ProjectPage() {
  const { currentUser, getProjectsByStudent, supervisors, students, milestones, evaluations, proposals } = useFYP()

  const student = currentUser as Student
  const project = getProjectsByStudent(student?.id || "")
  const supervisor = supervisors.find((s) => s.id === project?.supervisorId)
  const teamMembers = students.filter((s) => project?.studentIds.includes(s.id))
  const projectProposal = proposals.find((p) => p.projectId === project?.id)
  const projectEvaluations = evaluations.filter((e) => e.projectId === project?.id)

  const completedMilestones = milestones.filter((m) => m.status === "completed").length
  const progressPercentage = milestones.length > 0 ? (completedMilestones / milestones.length) * 100 : 0

  if (!project) {
    return (
      <DashboardLayout requiredRole="student">
        <Header title="My Project" subtitle="View your project details" />
        <div className="p-6">
          <Card className="bg-card">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileText className="h-16 w-16 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium text-foreground">No Project Assigned</h3>
              <p className="mt-2 text-sm text-muted-foreground text-center max-w-md">
                Contact your department coordinator to get assigned to a project.
              </p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout requiredRole="student">
      <Header title="My Project" subtitle="View your project details and progress" />

      <div className="p-6 space-y-6">
        {/* Project Header */}
        <Card className="bg-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{project.title}</CardTitle>
              <StatusBadge status={project.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">{project.description}</p>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Domain</p>
                <p className="font-medium text-foreground">{project.domain}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Session</p>
                <p className="font-medium text-foreground">
                  {project.session.replace("session-", "").replace("-", " ")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Updated</p>
                <p className="font-medium text-foreground">{project.updatedAt}</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-muted-foreground">Overall Progress</span>
                <span className="text-sm font-medium text-foreground">{Math.round(progressPercentage)}%</span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Technologies */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5 text-primary" />
                Technologies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span key={tech} className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                    {tech}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Team Members */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Team Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {teamMembers.map((member) => (
                  <div key={member.id} className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{member.name}</p>
                      <p className="text-sm text-muted-foreground">{member.rollNumber}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Supervisor */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Supervisor
              </CardTitle>
            </CardHeader>
            <CardContent>
              {supervisor ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-lg font-medium text-primary">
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
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">{supervisor.email}</p>
                    <p className="text-muted-foreground">Office Hours: {supervisor.officeHours}</p>
                    <div className="flex flex-wrap gap-1">
                      {supervisor.specialization.map((spec) => (
                        <span key={spec} className="text-xs bg-muted px-2 py-1 rounded">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground">No supervisor assigned</p>
              )}
            </CardContent>
          </Card>

          {/* Proposal Status */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Proposal Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              {projectProposal ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <StatusBadge status={projectProposal.status as any} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Submitted</span>
                    <span className="text-sm font-medium text-foreground">{projectProposal.submittedAt}</span>
                  </div>
                  {projectProposal.reviewedAt && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Reviewed</span>
                      <span className="text-sm font-medium text-foreground">{projectProposal.reviewedAt}</span>
                    </div>
                  )}
                  {projectProposal.feedback && (
                    <div className="pt-2 border-t border-border">
                      <p className="text-sm text-muted-foreground">Feedback: {projectProposal.feedback}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No proposal submitted yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
