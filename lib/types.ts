// Core Types for FYP Management System

export type UserRole = "student" | "supervisor" | "admin" | "coordinator"

export type ProjectStatus =
  | "proposal_pending"
  | "proposal_submitted"
  | "proposal_approved"
  | "proposal_rejected"
  | "in_progress"
  | "mid_evaluation"
  | "final_evaluation"
  | "completed"

export type DocumentType = "proposal" | "srs" | "sds" | "progress_report" | "final_report" | "viva_presentation"

export type EvaluationPhase = "proposal_defense" | "mid_term" | "final_evaluation" | "viva"

export type MilestoneStatus = "upcoming" | "in_progress" | "completed" | "overdue"

export type NotificationType =
  | "info"
  | "success"
  | "warning"
  | "error"
  | "proposal"
  | "document"
  | "evaluation"
  | "assignment"
  | "system"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  department: string
  avatar?: string
  createdAt?: string
  registeredAt?: string
  status?: "active" | "inactive" | "pending"
}

export interface Student extends User {
  role: "student"
  rollNumber: string
  batch: string
  projectId?: string
  supervisorId?: string
}

export interface Supervisor extends User {
  role: "supervisor"
  designation?: string
  specialization: string[] | string
  maxStudents: number
  currentStudents: number
  officeHours?: string
}

export interface Admin extends User {
  role: "admin"
}

export interface Coordinator extends User {
  role: "coordinator"
  department: string
}

export interface Project {
  id: string
  title: string
  description: string
  domain: string
  technologies: string[]
  studentIds: string[]
  supervisorId: string
  status: ProjectStatus
  session: string
  createdAt: string
  updatedAt: string
}

export interface Proposal {
  id: string
  projectId: string
  title: string
  problemStatement: string
  objectives: string[]
  scope: string
  methodology: string
  expectedOutcomes: string[]
  timeline: string
  submittedAt: string
  status: "pending" | "approved" | "rejected" | "revision_required"
  feedback?: string
  reviewedBy?: string
  reviewedAt?: string
}

export interface Document {
  id: string
  projectId: string
  type: DocumentType
  fileName: string
  fileUrl: string
  version: number
  uploadedBy: string
  uploadedAt: string
  status: "pending_review" | "approved" | "rejected" | "revision_required"
  feedback?: string
  reviewedBy?: string
  reviewedAt?: string
}

export interface Milestone {
  id: string
  sessionId: string
  name: string
  description: string
  phase: EvaluationPhase
  startDate: string
  endDate: string
  weightage: number
  status: MilestoneStatus
  deliverables: string[]
}

export interface Evaluation {
  id: string
  projectId: string
  milestoneId: string
  phase: EvaluationPhase
  evaluatorId: string
  marks: number
  maxMarks: number
  rubricScores: RubricScore[]
  comments: string
  recommendations?: string
  evaluatedAt: string
}

export interface RubricScore {
  criteriaId: string
  criteriaName: string
  maxScore: number
  score: number
  comments?: string
}

export interface EvaluationRubric {
  id: string
  phase: EvaluationPhase
  criteria: RubricCriteria[]
  totalMarks: number
}

export interface RubricCriteria {
  id: string
  name: string
  description: string
  maxScore: number
  weightage: number
}

export interface Session {
  id: string
  name: string
  year: number
  semester: "Spring" | "Fall"
  startDate: string
  endDate: string
  isActive: boolean
  milestones: string[]
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: NotificationType
  read: boolean
  createdAt: string
  link?: string
}

export interface SystemLog {
  id: string
  action: string
  userId: string
  userName: string
  userRole: UserRole
  details: string
  timestamp: string
  ipAddress?: string
}

export interface DepartmentStats {
  department: string
  totalStudents: number
  totalSupervisors: number
  activeProjects: number
  completedProjects: number
  pendingApprovals: number
}
