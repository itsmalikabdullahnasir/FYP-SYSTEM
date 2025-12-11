"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ClipboardCheck, Award, TrendingUp, Calendar } from "lucide-react"
import type { Student } from "@/lib/types"

export default function EvaluationsPage() {
  const { currentUser, getStudentEvaluations, milestones } = useFYP()

  const student = currentUser as Student
  const evaluations = getStudentEvaluations(student?.id || "")

  const totalMarks = evaluations.reduce((acc, e) => acc + e.marks, 0)
  const maxPossibleMarks = evaluations.reduce((acc, e) => acc + e.maxMarks, 0)
  const percentage = maxPossibleMarks > 0 ? (totalMarks / maxPossibleMarks) * 100 : 0

  const getGrade = (pct: number) => {
    if (pct >= 90) return { grade: "A+", color: "text-green-500" }
    if (pct >= 85) return { grade: "A", color: "text-green-500" }
    if (pct >= 80) return { grade: "A-", color: "text-green-400" }
    if (pct >= 75) return { grade: "B+", color: "text-blue-500" }
    if (pct >= 70) return { grade: "B", color: "text-blue-400" }
    if (pct >= 65) return { grade: "B-", color: "text-blue-300" }
    if (pct >= 60) return { grade: "C+", color: "text-yellow-500" }
    if (pct >= 55) return { grade: "C", color: "text-yellow-400" }
    if (pct >= 50) return { grade: "C-", color: "text-yellow-300" }
    return { grade: "F", color: "text-red-500" }
  }

  if (evaluations.length === 0) {
    return (
      <DashboardLayout requiredRole="student">
        <Header title="Evaluations" subtitle="View your evaluation results and marks breakdown" />
        <div className="p-6">
          <Card className="bg-card">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <ClipboardCheck className="h-16 w-16 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium text-foreground">No Evaluations Yet</h3>
              <p className="mt-2 text-sm text-muted-foreground text-center max-w-md">
                Your evaluation results will appear here once your supervisor completes the assessment.
              </p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout requiredRole="student">
      <Header title="Evaluations" subtitle="View your evaluation results and marks breakdown" />

      <div className="p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Marks</p>
                  <p className="text-2xl font-bold text-foreground">
                    {totalMarks}/{maxPossibleMarks}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-accent/10 p-3">
                  <TrendingUp className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Percentage</p>
                  <p className="text-2xl font-bold text-foreground">{percentage.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-blue-500/10 p-3">
                  <ClipboardCheck className="h-6 w-6 text-blue-500" />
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
                <div className="rounded-lg bg-green-500/10 p-3">
                  <Award className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Current Grade</p>
                  <p className={`text-2xl font-bold ${getGrade(percentage).color}`}>{getGrade(percentage).grade}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Evaluations */}
        <div className="space-y-4">
          {evaluations.map((evaluation) => {
            const milestone = milestones.find((m) => m.id === evaluation.milestoneId)
            const evalPercentage = (evaluation.marks / evaluation.maxMarks) * 100

            return (
              <Card key={evaluation.id} className="bg-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      {milestone?.name || evaluation.phase}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-primary/10 text-primary">
                        {evaluation.marks}/{evaluation.maxMarks}
                      </Badge>
                      <Badge variant="outline" className={getGrade(evalPercentage).color}>
                        {getGrade(evalPercentage).grade}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Score Progress</span>
                      <span className="text-sm font-medium text-foreground">{evalPercentage.toFixed(1)}%</span>
                    </div>
                    <Progress value={evalPercentage} className="h-2" />
                  </div>

                  {/* Rubric Scores */}
                  {evaluation.rubricScores && evaluation.rubricScores.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-foreground">Rubric Breakdown</p>
                      <div className="grid gap-2">
                        {evaluation.rubricScores.map((rubric) => (
                          <div key={rubric.criteriaId} className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{rubric.criteriaName}</span>
                            <span className="font-medium text-foreground">
                              {rubric.score}/{rubric.maxScore}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {evaluation.comments && (
                    <div className="pt-4 border-t border-border">
                      <p className="text-sm font-medium text-foreground mb-1">Comments</p>
                      <p className="text-sm text-muted-foreground">{evaluation.comments}</p>
                    </div>
                  )}

                  {evaluation.recommendations && (
                    <div className="pt-4 border-t border-border">
                      <p className="text-sm font-medium text-foreground mb-1">Recommendations</p>
                      <p className="text-sm text-muted-foreground">{evaluation.recommendations}</p>
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground">Evaluated on: {evaluation.evaluatedAt}</div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </DashboardLayout>
  )
}
