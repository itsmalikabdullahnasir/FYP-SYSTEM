"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ProgressTimeline } from "@/components/ui/progress-timeline"
import { Calendar, Clock, CheckCircle, AlertCircle, Play } from "lucide-react"

export default function MilestonesPage() {
  const { milestones } = useFYP()

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { icon: typeof CheckCircle; color: string; bgColor: string; label: string }> = {
      completed: { icon: CheckCircle, color: "text-green-500", bgColor: "bg-green-500/10", label: "Completed" },
      in_progress: { icon: Play, color: "text-blue-500", bgColor: "bg-blue-500/10", label: "In Progress" },
      upcoming: { icon: Clock, color: "text-muted-foreground", bgColor: "bg-muted", label: "Upcoming" },
      overdue: { icon: AlertCircle, color: "text-red-500", bgColor: "bg-red-500/10", label: "Overdue" },
    }
    return configs[status] || configs.upcoming
  }

  const timelineItems = milestones.map((m) => ({
    id: m.id,
    title: m.name,
    description: m.description,
    date: `${m.startDate} - ${m.endDate}`,
    status: m.status,
  }))

  return (
    <DashboardLayout requiredRole="student">
      <Header title="Milestones" subtitle="Track your FYP milestones and deadlines" />

      <div className="p-6 space-y-6">
        {/* Timeline Overview */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Timeline Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressTimeline items={timelineItems} />
          </CardContent>
        </Card>

        {/* Detailed Milestones */}
        <div className="grid gap-4 md:grid-cols-2">
          {milestones.map((milestone) => {
            const config = getStatusConfig(milestone.status)
            const Icon = config.icon

            return (
              <Card key={milestone.id} className="bg-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${config.bgColor}`}>
                        <Icon className={`h-5 w-5 ${config.color}`} />
                      </div>
                      {milestone.name}
                    </CardTitle>
                    <Badge variant="outline" className={config.color}>
                      {config.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{milestone.description}</p>

                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {milestone.startDate} - {milestone.endDate}
                    </div>
                    <Badge variant="secondary">Weightage: {milestone.weightage}%</Badge>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Deliverables</p>
                    <ul className="space-y-1">
                      {milestone.deliverables.map((deliverable, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                          {deliverable}
                        </li>
                      ))}
                    </ul>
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
