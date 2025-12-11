"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { ClipboardCheck, Plus, Edit, Trash2, Loader2 } from "lucide-react"
import type { EvaluationRubric, RubricCriteria, EvaluationPhase } from "@/lib/types"

const phaseLabels: Record<string, string> = {
  proposal_defense: "Proposal Defense",
  mid_term: "Mid-Term Evaluation",
  final_evaluation: "Final Evaluation",
  viva: "Viva Voce",
}

const phaseOptions: EvaluationPhase[] = ["proposal_defense", "mid_term", "final_evaluation", "viva"]

export default function AdminRubricsPage() {
  const { rubrics, createRubric, updateRubric, deleteRubric, isLoading } = useFYP()
  const { toast } = useToast()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [selectedRubric, setSelectedRubric] = useState<EvaluationRubric | null>(null)
  const [formData, setFormData] = useState({
    phase: "proposal_defense" as EvaluationPhase,
    totalMarks: 100,
    criteria: [{ id: "", name: "", description: "", maxScore: 25, weightage: 25 }] as RubricCriteria[],
  })

  const resetForm = () => {
    setFormData({
      phase: "proposal_defense",
      totalMarks: 100,
      criteria: [{ id: "", name: "", description: "", maxScore: 25, weightage: 25 }],
    })
    setSelectedRubric(null)
    setIsEditMode(false)
  }

  const openAddDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (rubric: EvaluationRubric) => {
    setSelectedRubric(rubric)
    setFormData({
      phase: rubric.phase,
      totalMarks: rubric.totalMarks,
      criteria: rubric.criteria,
    })
    setIsEditMode(true)
    setIsDialogOpen(true)
  }

  const addCriteria = () => {
    setFormData((prev) => ({
      ...prev,
      criteria: [
        ...prev.criteria,
        { id: `crit-${Date.now()}`, name: "", description: "", maxScore: 25, weightage: 25 },
      ],
    }))
  }

  const removeCriteria = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      criteria: prev.criteria.filter((_, i) => i !== index),
    }))
  }

  const updateCriteria = (index: number, field: keyof RubricCriteria, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      criteria: prev.criteria.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    }))
  }

  const handleSubmit = async () => {
    // Validate
    if (!formData.criteria.length || formData.criteria.some((c) => !c.name)) {
      toast({ title: "Error", description: "Please fill in all criteria names", variant: "destructive" })
      return
    }

    // Generate IDs for new criteria
    const criteriaWithIds = formData.criteria.map((c, i) => ({
      ...c,
      id: c.id || `crit-${Date.now()}-${i}`,
    }))

    if (isEditMode && selectedRubric) {
      await updateRubric(selectedRubric.id, { ...formData, criteria: criteriaWithIds })
      toast({ title: "Success", description: "Rubric updated successfully" })
    } else {
      const result = await createRubric({ ...formData, criteria: criteriaWithIds })
      if (result.success) {
        toast({ title: "Success", description: "Rubric created successfully" })
      } else {
        toast({ title: "Error", description: result.error || "Failed to create rubric", variant: "destructive" })
      }
    }

    setIsDialogOpen(false)
    resetForm()
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this rubric?")) {
      await deleteRubric(id)
      toast({ title: "Success", description: "Rubric deleted successfully" })
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout requiredRole="admin">
        <Header title="Evaluation Rubrics" subtitle="Configure grading criteria and rubrics" />
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout requiredRole="admin">
      <Header title="Evaluation Rubrics" subtitle="Configure grading criteria and rubrics" />

      <div className="p-6 space-y-6">
        <div className="flex justify-end">
          <Button onClick={openAddDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Add Rubric
          </Button>
        </div>

        <div className="space-y-6">
          {rubrics.length === 0 ? (
            <Card className="bg-card">
              <CardContent className="py-8 text-center text-muted-foreground">
                No rubrics found. Add your first evaluation rubric.
              </CardContent>
            </Card>
          ) : (
            rubrics.map((rubric) => (
              <Card key={rubric.id} className="bg-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <ClipboardCheck className="h-5 w-5 text-primary" />
                      {phaseLabels[rubric.phase] || rubric.phase}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge>Total: {rubric.totalMarks} marks</Badge>
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(rubric)}>
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(rubric.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Criteria</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Max Score</TableHead>
                        <TableHead className="text-right">Weightage</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rubric.criteria.map((criterion) => (
                        <TableRow key={criterion.id}>
                          <TableCell className="font-medium">{criterion.name}</TableCell>
                          <TableCell className="text-muted-foreground">{criterion.description}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline">{criterion.maxScore}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="secondary">{criterion.weightage}%</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Rubric" : "Add New Rubric"}</DialogTitle>
            <DialogDescription>
              {isEditMode ? "Update the evaluation rubric details" : "Create a new evaluation rubric with criteria"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Evaluation Phase</Label>
                <Select
                  value={formData.phase}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, phase: v as EvaluationPhase }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {phaseOptions.map((phase) => (
                      <SelectItem key={phase} value={phase}>
                        {phaseLabels[phase]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Total Marks</Label>
                <Input
                  type="number"
                  value={formData.totalMarks}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, totalMarks: Number.parseInt(e.target.value) || 0 }))
                  }
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Criteria</Label>
                <Button type="button" variant="outline" size="sm" onClick={addCriteria}>
                  <Plus className="h-4 w-4 mr-1" /> Add Criteria
                </Button>
              </div>

              {formData.criteria.map((crit, idx) => (
                <div key={idx} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Criteria {idx + 1}</span>
                    {formData.criteria.length > 1 && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeCriteria(idx)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <Input
                      placeholder="Criteria Name"
                      value={crit.name}
                      onChange={(e) => updateCriteria(idx, "name", e.target.value)}
                    />
                    <Textarea
                      placeholder="Description"
                      value={crit.description}
                      onChange={(e) => updateCriteria(idx, "description", e.target.value)}
                      className="min-h-[60px]"
                    />
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Max Score</Label>
                      <Input
                        type="number"
                        value={crit.maxScore}
                        onChange={(e) => updateCriteria(idx, "maxScore", Number.parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Weightage (%)</Label>
                      <Input
                        type="number"
                        value={crit.weightage}
                        onChange={(e) => updateCriteria(idx, "weightage", Number.parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>{isEditMode ? "Update" : "Create"} Rubric</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
