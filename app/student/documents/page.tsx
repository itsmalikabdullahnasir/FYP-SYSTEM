"use client"

import type React from "react"

import { useState, useRef } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Upload, FileText, Check, Clock, X, AlertCircle, Download, File } from "lucide-react"
import type { Student, DocumentType } from "@/lib/types"

const documentTypes: { value: DocumentType; label: string; description: string }[] = [
  { value: "proposal", label: "Proposal Document", description: "Project proposal document" },
  { value: "srs", label: "SRS Document", description: "Software Requirements Specification" },
  { value: "sds", label: "SDS Document", description: "Software Design Specification" },
  { value: "progress_report", label: "Progress Report", description: "Periodic progress report" },
  { value: "final_report", label: "Final Report", description: "Complete final project report" },
  { value: "viva_presentation", label: "Viva Presentation", description: "Final presentation slides" },
]

export default function DocumentsPage() {
  const { currentUser, documents, getProjectsByStudent, uploadDocument } = useFYP()
  const { toast } = useToast()
  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const [selectedType, setSelectedType] = useState<DocumentType | "">("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const student = currentUser as Student
  const project = getProjectsByStudent(student?.id || "")
  const projectDocuments = documents.filter((d) => d.projectId === project?.id)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ]
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PDF or Word document",
          variant: "destructive",
        })
        return
      }
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Maximum file size is 10MB",
          variant: "destructive",
        })
        return
      }
      setSelectedFile(file)
    }
  }

  const handleUpload = async () => {
    if (!project || !selectedType || !selectedFile) {
      toast({
        title: "Error",
        description: "Please select a document type and file",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)
    try {
      await uploadDocument({
        projectId: project.id,
        type: selectedType,
        fileName: selectedFile.name,
        fileUrl: `/documents/${project.id}/${selectedType}_${Date.now()}.pdf`,
        uploadedBy: student.id,
      })

      toast({
        title: "Document Uploaded",
        description: "Your document has been uploaded successfully and is pending review.",
      })

      setIsUploadOpen(false)
      setSelectedType("")
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to upload document. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <Check className="h-4 w-4 text-green-500" />
      case "rejected":
        return <X className="h-4 w-4 text-red-500" />
      case "revision_required":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      default:
        return <Clock className="h-4 w-4 text-blue-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { label: string; className: string }> = {
      pending_review: { label: "Pending Review", className: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
      approved: { label: "Approved", className: "bg-green-500/20 text-green-400 border-green-500/30" },
      rejected: { label: "Rejected", className: "bg-red-500/20 text-red-400 border-red-500/30" },
      revision_required: {
        label: "Revision Required",
        className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      },
    }
    const config = configs[status] || configs.pending_review
    return (
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
    )
  }

  // Group documents by type
  const documentsByType = documentTypes.map((type) => ({
    ...type,
    documents: projectDocuments.filter((d) => d.type === type.value).sort((a, b) => b.version - a.version),
  }))

  return (
    <DashboardLayout requiredRole="student">
      <Header title="Documents" subtitle="Upload and manage your project documents" />

      <div className="p-6 space-y-6">
        {/* Upload Button */}
        <div className="flex justify-end">
          <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Upload className="h-4 w-4" />
                Upload Document
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Upload Document</DialogTitle>
                <DialogDescription>Select the document type and upload your file</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Document Type</Label>
                  <Select value={selectedType} onValueChange={(v) => setSelectedType(v as DocumentType)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select document type" />
                    </SelectTrigger>
                    <SelectContent>
                      {documentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Upload File</Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-all"
                  >
                    {selectedFile ? (
                      <div className="flex items-center gap-3 p-4">
                        <File className="h-8 w-8 text-primary" />
                        <div className="text-left">
                          <p className="text-sm font-medium text-foreground">{selectedFile.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">Click to upload or drag and drop</p>
                        <p className="text-xs text-muted-foreground">PDF, DOC, DOCX (Max 10MB)</p>
                      </>
                    )}
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsUploadOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpload} disabled={isUploading || !selectedFile || !selectedType}>
                  {isUploading ? "Uploading..." : "Upload"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Document Categories */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {documentsByType.map((category) => (
            <Card key={category.value} className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  {category.label}
                </CardTitle>
                <CardDescription>{category.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {category.documents.length > 0 ? (
                  <div className="space-y-3">
                    {category.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50"
                      >
                        <div className="flex items-center gap-3">
                          {getStatusIcon(doc.status)}
                          <div>
                            <p className="text-sm font-medium text-foreground truncate max-w-[120px]">{doc.fileName}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-muted-foreground">v{doc.version}</span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(doc.uploadedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(doc.status)}
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <FileText className="h-8 w-8 mx-auto text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">No documents uploaded</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
