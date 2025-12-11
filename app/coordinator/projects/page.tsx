"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/ui/status-badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, FolderOpen } from "lucide-react"
import type { Coordinator, ProjectStatus } from "@/lib/types"

export default function CoordinatorProjectsPage() {
  const { currentUser, projects, students, supervisors, evaluations } = useFYP()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">("all")

  const coordinator = currentUser as Coordinator
  const deptProjects = projects.filter((p) => {
    const projectStudents = students.filter((s) => p.studentIds.includes(s.id))
    return projectStudents.some((s) => s.department === coordinator?.department)
  })

  const filteredProjects = deptProjects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.domain.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || project.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <DashboardLayout requiredRole="coordinator">
      <Header title="All Projects" subtitle="View and monitor all department projects" />

      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ProjectStatus | "all")}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="proposal_pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="mid_evaluation">Mid Evaluation</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Projects Table */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-primary" />
              Projects ({filteredProjects.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project Title</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Supervisor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProjects.map((project) => {
                  const projectStudents = students.filter((s) => project.studentIds.includes(s.id))
                  const supervisor = supervisors.find((s) => s.id === project.supervisorId)
                  const projectEvals = evaluations.filter((e) => e.projectId === project.id)
                  const totalMarks = projectEvals.reduce((acc, e) => acc + e.marks, 0)
                  const maxMarks = projectEvals.reduce((acc, e) => acc + e.maxMarks, 0)
                  const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0

                  return (
                    <TableRow key={project.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{project.title}</p>
                          <div className="flex gap-1 mt-1">
                            {project.technologies.slice(0, 2).map((tech) => (
                              <Badge key={tech} variant="secondary" className="text-xs">
                                {tech}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{project.domain}</TableCell>
                      <TableCell>{projectStudents.map((s) => s.name).join(", ")}</TableCell>
                      <TableCell>{supervisor?.name}</TableCell>
                      <TableCell>
                        <StatusBadge status={project.status} />
                      </TableCell>
                      <TableCell>
                        <Badge variant={percentage >= 70 ? "default" : "secondary"}>{percentage.toFixed(0)}%</Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
