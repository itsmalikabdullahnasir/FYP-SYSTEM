"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { GraduationCap, Mail, Clock } from "lucide-react"
import type { Coordinator } from "@/lib/types"

export default function CoordinatorSupervisorsPage() {
  const { currentUser, supervisors, projects, students, evaluations } = useFYP()

  const coordinator = currentUser as Coordinator
  const deptSupervisors = supervisors.filter((s) => s.department === coordinator?.department)

  return (
    <DashboardLayout requiredRole="coordinator">
      <Header title="Supervisors" subtitle="Monitor supervisor workload and performance" />

      <div className="p-6 space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {deptSupervisors.map((supervisor) => {
            const supervisorProjects = projects.filter((p) => p.supervisorId === supervisor.id)
            const supervisorStudents = students.filter((s) => s.supervisorId === supervisor.id)
            const supervisorEvals = evaluations.filter((e) => e.evaluatorId === supervisor.id)
            const workload = (supervisor.currentStudents / supervisor.maxStudents) * 100

            const avgScore =
              supervisorEvals.length > 0
                ? supervisorEvals.reduce((acc, e) => acc + (e.marks / e.maxMarks) * 100, 0) / supervisorEvals.length
                : 0

            return (
              <Card key={supervisor.id} className="bg-card">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                        <GraduationCap className="h-7 w-7 text-primary" />
                      </div>
                      <div>
                        <CardTitle>{supervisor.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{supervisor.designation}</p>
                      </div>
                    </div>
                    <Badge variant={workload >= 100 ? "destructive" : workload >= 75 ? "secondary" : "default"}>
                      {supervisor.currentStudents}/{supervisor.maxStudents} students
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {supervisor.email}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    Office Hours: {supervisor.officeHours}
                  </div>

                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Specialization</p>
                    <div className="flex flex-wrap gap-1">
                      {supervisor.specialization.map((spec) => (
                        <Badge key={spec} variant="outline" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Workload</span>
                      <span className="font-medium text-foreground">{workload.toFixed(0)}%</span>
                    </div>
                    <Progress value={workload} className="h-2" />
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border text-center">
                    <div>
                      <p className="text-xl font-bold text-foreground">{supervisorProjects.length}</p>
                      <p className="text-xs text-muted-foreground">Projects</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-foreground">{supervisorEvals.length}</p>
                      <p className="text-xs text-muted-foreground">Evaluations</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-foreground">{avgScore.toFixed(0)}%</p>
                      <p className="text-xs text-muted-foreground">Avg Score</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </DashboardLayout>
  )
}
