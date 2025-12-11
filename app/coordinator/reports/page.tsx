"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { FileText, Download, BarChart3, PieChart, Users, FolderKanban } from "lucide-react"
import type { Coordinator } from "@/lib/types"

export default function CoordinatorReportsPage() {
  const { currentUser, students, supervisors, projects, evaluations, milestones } = useFYP()
  const { toast } = useToast()

  const coordinator = currentUser as Coordinator
  const deptStudents = students.filter((s) => s.department === coordinator?.department)
  const deptSupervisors = supervisors.filter((s) => s.department === coordinator?.department)
  const deptProjects = projects.filter((p) => {
    const projectStudents = students.filter((s) => p.studentIds.includes(s.id))
    return projectStudents.some((s) => s.department === coordinator?.department)
  })

  // Generate report data
  const projectReportData = deptProjects.map((project) => {
    const projectStudents = students.filter((s) => project.studentIds.includes(s.id))
    const supervisor = supervisors.find((s) => s.id === project.supervisorId)
    const projectEvals = evaluations.filter((e) => e.projectId === project.id)
    const totalMarks = projectEvals.reduce((acc, e) => acc + e.marks, 0)
    const maxMarks = projectEvals.reduce((acc, e) => acc + e.maxMarks, 0)

    return {
      project,
      students: projectStudents,
      supervisor,
      totalMarks,
      maxMarks,
      percentage: maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0,
    }
  })

  const exportStudentReport = () => {
    const headers = ["Student Name", "Email", "Roll Number", "Project", "Supervisor", "Status"]
    const rows = deptStudents.map((student) => {
      const project = projects.find((p) => p.studentIds.includes(student.id))
      const supervisor = project ? supervisors.find((s) => s.id === project.supervisorId) : null
      return [
        student.name,
        student.email,
        student.rollNumber || "-",
        project?.title || "Not Assigned",
        supervisor?.name || "Not Assigned",
        project?.status || "N/A",
      ]
    })

    downloadCSV([headers, ...rows], "student_progress_report.csv")
    toast({ title: "Export Complete", description: "Student progress report downloaded successfully." })
  }

  const exportSupervisorReport = () => {
    const headers = ["Supervisor Name", "Email", "Designation", "Students Assigned", "Projects", "Avg. Score"]
    const rows = deptSupervisors.map((supervisor) => {
      const supProjects = projects.filter((p) => p.supervisorId === supervisor.id)
      const studentCount = supProjects.reduce((acc, p) => acc + p.studentIds.length, 0)
      const supEvals = evaluations.filter((e) => supProjects.some((p) => p.id === e.projectId))
      const avgScore =
        supEvals.length > 0 ? supEvals.reduce((acc, e) => acc + (e.marks / e.maxMarks) * 100, 0) / supEvals.length : 0

      return [
        supervisor.name,
        supervisor.email,
        supervisor.designation || "-",
        studentCount.toString(),
        supProjects.length.toString(),
        avgScore > 0 ? `${avgScore.toFixed(1)}%` : "-",
      ]
    })

    downloadCSV([headers, ...rows], "supervisor_workload_report.csv")
    toast({ title: "Export Complete", description: "Supervisor workload report downloaded successfully." })
  }

  const exportProjectReport = () => {
    const headers = ["Project Title", "Students", "Supervisor", "Status", "Marks", "Percentage"]
    const rows = projectReportData.map(
      ({ project, students: projStudents, supervisor, totalMarks, maxMarks, percentage }) => [
        project.title,
        projStudents.map((s) => s.name).join("; "),
        supervisor?.name || "-",
        project.status.replace(/_/g, " "),
        maxMarks > 0 ? `${totalMarks}/${maxMarks}` : "-",
        percentage > 0 ? `${percentage.toFixed(1)}%` : "-",
      ],
    )

    downloadCSV([headers, ...rows], "project_summary_report.csv")
    toast({ title: "Export Complete", description: "Project summary report downloaded successfully." })
  }

  const exportMilestoneReport = () => {
    const headers = ["Milestone", "Project", "Due Date", "Status", "Completion %"]
    const rows = milestones
      .filter((m) => deptProjects.some((p) => p.id === m.projectId))
      .map((milestone) => {
        const project = projects.find((p) => p.id === milestone.projectId)
        return [
          milestone.title,
          project?.title || "-",
          milestone.dueDate,
          milestone.status,
          `${milestone.completionPercentage || 0}%`,
        ]
      })

    downloadCSV([headers, ...rows], "milestone_completion_report.csv")
    toast({ title: "Export Complete", description: "Milestone completion report downloaded successfully." })
  }

  const exportProjectMarksCSV = () => {
    const headers = ["Project", "Students", "Supervisor", "Status", "Marks", "Percentage"]
    const rows = projectReportData.map(
      ({ project, students: projStudents, supervisor, totalMarks, maxMarks, percentage }) => [
        project.title,
        projStudents.map((s) => s.name).join("; "),
        supervisor?.name || "-",
        project.status.replace(/_/g, " "),
        maxMarks > 0 ? `${totalMarks}/${maxMarks}` : "-",
        percentage > 0 ? `${percentage.toFixed(1)}%` : "-",
      ],
    )

    downloadCSV([headers, ...rows], "project_marks_summary.csv")
    toast({ title: "Export Complete", description: "Project marks summary downloaded successfully." })
  }

  const downloadCSV = (data: string[][], filename: string) => {
    const csvContent = data
      .map((row) =>
        row
          .map((cell) => {
            const escaped = cell.replace(/"/g, '""')
            return `"${escaped}"`
          })
          .join(","),
      )
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  }

  const reportTypes = [
    {
      title: "Student Progress Report",
      icon: BarChart3,
      description: "Individual student performance metrics",
      onExport: exportStudentReport,
    },
    {
      title: "Supervisor Workload Report",
      icon: PieChart,
      description: "Supervisor assignment and evaluation statistics",
      onExport: exportSupervisorReport,
    },
    {
      title: "Project Summary Report",
      icon: FileText,
      description: "Complete project status and marks overview",
      onExport: exportProjectReport,
    },
    {
      title: "Milestone Completion Report",
      icon: FolderKanban,
      description: "Phase-wise completion analytics",
      onExport: exportMilestoneReport,
    },
  ]

  return (
    <DashboardLayout requiredRole="coordinator">
      <Header title="Reports" subtitle="Generate and download department reports" />

      <div className="p-6 space-y-6">
        {/* Report Types */}
        <div className="grid gap-4 md:grid-cols-2">
          {reportTypes.map((report) => {
            const Icon = report.icon
            return (
              <Card key={report.title} className="bg-card border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-lg bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{report.title}</p>
                        <p className="text-sm text-muted-foreground">{report.description}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={report.onExport} className="gap-2 bg-transparent">
                      <Download className="h-4 w-4" />
                      Export
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Project Marks Summary */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Project Marks Summary</CardTitle>
              <Button variant="outline" size="sm" onClick={exportProjectMarksCSV} className="gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Supervisor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Percentage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projectReportData.length > 0 ? (
                  projectReportData.map(
                    ({ project, students: projStudents, supervisor, totalMarks, maxMarks, percentage }) => (
                      <TableRow key={project.id}>
                        <TableCell className="font-medium">{project.title}</TableCell>
                        <TableCell>{projStudents.map((s) => s.name).join(", ") || "-"}</TableCell>
                        <TableCell>{supervisor?.name || "-"}</TableCell>
                        <TableCell>
                          <Badge variant={project.status === "completed" ? "default" : "secondary"}>
                            {project.status.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>{maxMarks > 0 ? `${totalMarks}/${maxMarks}` : "-"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={percentage >= 70 ? "default" : percentage >= 50 ? "secondary" : "destructive"}
                          >
                            {percentage > 0 ? `${percentage.toFixed(1)}%` : "-"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ),
                  )
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No projects found in your department
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Summary Statistics */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="bg-card border-border">
            <CardContent className="p-6 text-center">
              <Users className="h-8 w-8 mx-auto text-primary mb-2" />
              <p className="text-3xl font-bold text-foreground">{deptStudents.length}</p>
              <p className="text-sm text-muted-foreground">Total Students</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6 text-center">
              <FolderKanban className="h-8 w-8 mx-auto text-primary mb-2" />
              <p className="text-3xl font-bold text-foreground">{deptProjects.length}</p>
              <p className="text-sm text-muted-foreground">Total Projects</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6 text-center">
              <FileText className="h-8 w-8 mx-auto text-green-500 mb-2" />
              <p className="text-3xl font-bold text-foreground">
                {deptProjects.filter((p) => p.status === "completed").length}
              </p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6 text-center">
              <BarChart3 className="h-8 w-8 mx-auto text-accent mb-2" />
              <p className="text-3xl font-bold text-foreground">
                {projectReportData.length > 0
                  ? (projectReportData.reduce((acc, p) => acc + p.percentage, 0) / projectReportData.length).toFixed(0)
                  : 0}
                %
              </p>
              <p className="text-sm text-muted-foreground">Average Score</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
