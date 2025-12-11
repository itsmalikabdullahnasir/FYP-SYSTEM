"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { StatCard } from "@/components/ui/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Badge } from "@/components/ui/badge"
import { Users, FileText, ClipboardCheck, FolderOpen, Clock } from "lucide-react"
import Link from "next/link"
import type { Supervisor } from "@/lib/types"

export default function SupervisorDashboard() {
  const { currentUser, getProjectsBySupervisor, students, proposals, documents, evaluations } = useFYP()

  const supervisor = currentUser as Supervisor
  const myProjects = getProjectsBySupervisor(supervisor?.id || "")
  const myStudents = students.filter((s) => s.supervisorId === supervisor?.id)
  const pendingProposals = proposals.filter(
    (p) => p.status === "pending" && myProjects.some((proj) => proj.id === p.projectId),
  )
  const pendingDocs = documents.filter(
    (d) => d.status === "pending_review" && myProjects.some((proj) => proj.id === d.projectId),
  )

  return (
    <DashboardLayout requiredRole="supervisor">
      <Header
        title={`Welcome, ${supervisor?.name}`}
        subtitle="Supervisor Dashboard - Manage your students and projects"
      />

      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="My Students"
            value={myStudents.length}
            icon={Users}
            description={`${supervisor?.maxStudents - supervisor?.currentStudents} slots available`}
          />
          <StatCard
            title="Active Projects"
            value={myProjects.length}
            icon={FolderOpen}
            description="Under supervision"
          />
          <StatCard
            title="Pending Proposals"
            value={pendingProposals.length}
            icon={FileText}
            description="Awaiting review"
          />
          <StatCard
            title="Pending Documents"
            value={pendingDocs.length}
            icon={ClipboardCheck}
            description="Need feedback"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* My Projects */}
          <Card className="bg-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>My Projects</CardTitle>
                <Link href="/supervisor/students" className="text-sm text-primary hover:underline">
                  View all
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {myProjects.length > 0 ? (
                <div className="space-y-4">
                  {myProjects.slice(0, 4).map((project) => {
                    const projectStudents = students.filter((s) => project.studentIds.includes(s.id))
                    return (
                      <div
                        key={project.id}
                        className="flex items-start justify-between p-4 rounded-lg border border-border"
                      >
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{project.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {projectStudents.map((s) => s.name).join(", ")}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {project.technologies.slice(0, 3).map((tech) => (
                              <Badge key={tech} variant="secondary" className="text-xs">
                                {tech}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <StatusBadge status={project.status} />
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">No projects assigned</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Actions */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Pending Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingProposals.length > 0 && (
                  <Link href="/supervisor/proposals" className="block">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/10">
                          <FileText className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">Review Proposals</p>
                          <p className="text-sm text-muted-foreground">
                            {pendingProposals.length} proposal{pendingProposals.length > 1 ? "s" : ""} pending
                          </p>
                        </div>
                      </div>
                      <Badge variant="destructive">{pendingProposals.length}</Badge>
                    </div>
                  </Link>
                )}

                {pendingDocs.length > 0 && (
                  <Link href="/supervisor/documents" className="block">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-yellow-500/10">
                          <ClipboardCheck className="h-5 w-5 text-yellow-500" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">Review Documents</p>
                          <p className="text-sm text-muted-foreground">
                            {pendingDocs.length} document{pendingDocs.length > 1 ? "s" : ""} pending
                          </p>
                        </div>
                      </div>
                      <Badge variant="destructive">{pendingDocs.length}</Badge>
                    </div>
                  </Link>
                )}

                {pendingProposals.length === 0 && pendingDocs.length === 0 && (
                  <div className="text-center py-8">
                    <ClipboardCheck className="h-12 w-12 mx-auto text-green-500" />
                    <p className="mt-4 text-muted-foreground">All caught up!</p>
                    <p className="text-sm text-muted-foreground">No pending actions</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
