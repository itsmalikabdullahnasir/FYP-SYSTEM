"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { StatCard } from "@/components/ui/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, GraduationCap, FolderOpen, Calendar, Activity, Settings } from "lucide-react"
import Link from "next/link"

export default function AdminDashboard() {
  const { students, supervisors, projects, sessions, systemLogs, getUnassignedStudents } = useFYP()

  const activeSession = sessions.find((s) => s.isActive)
  const unassignedStudents = getUnassignedStudents()
  const recentLogs = systemLogs.slice(0, 5)

  return (
    <DashboardLayout requiredRole="admin">
      <Header title="Admin Dashboard" subtitle="System overview and management" />

      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={students.length}
            icon={Users}
            description={`${unassignedStudents.length} unassigned`}
          />
          <StatCard
            title="Total Supervisors"
            value={supervisors.length}
            icon={GraduationCap}
            description="Faculty members"
          />
          <StatCard title="Active Projects" value={projects.length} icon={FolderOpen} description="In progress" />
          <StatCard
            title="Active Session"
            value={activeSession?.name || "None"}
            icon={Calendar}
            description={activeSession ? `${activeSession.startDate} - ${activeSession.endDate}` : ""}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Quick Actions */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                <Link href="/admin/assign" className="block">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium text-foreground">Assign Supervisors</p>
                        <p className="text-sm text-muted-foreground">{unassignedStudents.length} students pending</p>
                      </div>
                    </div>
                    {unassignedStudents.length > 0 && <Badge variant="destructive">{unassignedStudents.length}</Badge>}
                  </div>
                </Link>
                <Link href="/admin/users" className="block">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <GraduationCap className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium text-foreground">Manage Users</p>
                        <p className="text-sm text-muted-foreground">Add or edit users</p>
                      </div>
                    </div>
                  </div>
                </Link>
                <Link href="/admin/sessions" className="block">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium text-foreground">Session Management</p>
                        <p className="text-sm text-muted-foreground">Configure sessions and milestones</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="bg-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Recent Activity
                </CardTitle>
                <Link href="/admin/logs" className="text-sm text-primary hover:underline">
                  View all
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentLogs.length > 0 ? (
                <div className="space-y-3">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{log.action.replace(/_/g, " ")}</p>
                        <p className="text-xs text-muted-foreground">{log.details}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          By {log.userName} • {new Date(log.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No recent activity</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Supervisors Overview */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Supervisor Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {supervisors.map((supervisor) => {
                const available = supervisor.maxStudents - supervisor.currentStudents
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
                        <p className="text-xs text-muted-foreground">{supervisor.department}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Slots</span>
                      <Badge variant={available > 0 ? "default" : "secondary"}>
                        {supervisor.currentStudents}/{supervisor.maxStudents}
                      </Badge>
                    </div>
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
