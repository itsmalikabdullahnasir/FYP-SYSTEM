"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import type {
  User,
  Student,
  Supervisor,
  Project,
  Proposal,
  Document,
  Milestone,
  Evaluation,
  Session,
  Notification,
  SystemLog,
  EvaluationRubric,
} from "./types"

const STORAGE_KEY = "fyp_management_current_user"

interface RegisterData {
  name: string
  email: string
  password: string
  role: "student" | "supervisor"
  department: string
  rollNumber?: string
  batch?: string
  designation?: string
  specialization?: string
}

interface FYPContextType {
  // Current user state
  currentUser: User | null
  isAuthenticated: boolean
  isLoading: boolean

  // Data state
  students: Student[]
  supervisors: Supervisor[]
  projects: Project[]
  proposals: Proposal[]
  documents: Document[]
  milestones: Milestone[]
  evaluations: Evaluation[]
  sessions: Session[]
  notifications: Notification[]
  systemLogs: SystemLog[]
  rubrics: EvaluationRubric[]

  // Data loading
  refreshData: () => Promise<void>

  // Auth actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; redirectTo?: string }>
  logout: () => void
  register: (userData: RegisterData) => Promise<{ success: boolean; error?: string }>

  // User actions
  createUser: (userData: Partial<User>) => Promise<void>
  updateUser: (userId: string, userData: Partial<User>) => Promise<void>
  deleteUser: (userId: string, role: string) => Promise<void>

  // Project actions
  createProject: (projectData: Omit<Project, "id">) => Promise<void>
  updateProject: (projectId: string, updates: Partial<Project>) => Promise<void>

  // Proposal actions
  submitProposal: (proposalData: Omit<Proposal, "id" | "submittedAt" | "status">) => Promise<void>
  reviewProposal: (proposalId: string, status: "approved" | "rejected" | "revision_required", feedback: string) => void

  // Document actions
  uploadDocument: (doc: Omit<Document, "id" | "uploadedAt" | "status" | "version">) => Promise<void>
  reviewDocument: (
    docId: string,
    status: "approved" | "rejected" | "revision_required",
    feedback: string,
  ) => Promise<void>

  // Milestone actions
  createMilestone: (milestoneData: Omit<Milestone, "id">) => Promise<void>
  updateMilestone: (milestoneId: string, updates: Partial<Milestone>) => Promise<void>
  deleteMilestone: (milestoneId: string) => Promise<void>

  // Evaluation actions
  submitEvaluation: (evalData: Omit<Evaluation, "id" | "evaluatedAt">) => Promise<void>

  // Session actions
  createSession: (sessionData: Omit<Session, "id">) => Promise<void>
  updateSession: (sessionId: string, updates: Partial<Session>) => Promise<void>
  deleteSession: (sessionId: string) => Promise<void>

  // Rubric actions
  createRubric: (rubricData: Omit<EvaluationRubric, "id">) => Promise<void>
  updateRubric: (rubricId: string, updates: Partial<EvaluationRubric>) => Promise<void>
  deleteRubric: (rubricId: string) => Promise<void>

  // Assignment actions
  assignSupervisor: (studentId: string, supervisorId: string, projectTitle: string) => Promise<void>

  // Notification actions
  markNotificationRead: (notificationId: string) => void

  // Helper functions
  getProjectsByStudent: (studentId: string) => Project | undefined
  getProjectsBySupervisor: (supervisorId: string) => Project[]
  getStudentsBySupervisor: (supervisorId: string) => Student[]
  getUnassignedStudents: () => Student[]
  getPendingProposals: () => Proposal[]
  getPendingDocuments: () => Document[]
  getStudentEvaluations: (studentId: string) => Evaluation[]
  getCurrentMilestone: () => Milestone | undefined
}

const FYPContext = createContext<FYPContextType | undefined>(undefined)

export function FYPProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasMounted, setHasMounted] = useState(false)
  const [students, setStudents] = useState<Student[]>([])
  const [supervisors, setSupervisors] = useState<Supervisor[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([])
  const [rubrics, setRubrics] = useState<EvaluationRubric[]>([])

  const isAuthenticated = currentUser !== null

  const refreshData = useCallback(async () => {
    try {
      const [
        studentsRes,
        supervisorsRes,
        projectsRes,
        proposalsRes,
        documentsRes,
        milestonesRes,
        evaluationsRes,
        sessionsRes,
        notificationsRes,
        logsRes,
        rubricsRes,
      ] = await Promise.all([
        fetch("/api/users?role=student"),
        fetch("/api/users?role=supervisor"),
        fetch("/api/projects"),
        fetch("/api/proposals"),
        fetch("/api/documents"),
        fetch("/api/milestones"),
        fetch("/api/evaluations"),
        fetch("/api/sessions"),
        fetch("/api/notifications"),
        fetch("/api/logs"),
        fetch("/api/rubrics"),
      ])

      const [
        studentsData,
        supervisorsData,
        projectsData,
        proposalsData,
        documentsData,
        milestonesData,
        evaluationsData,
        sessionsData,
        notificationsData,
        logsData,
        rubricsData,
      ] = await Promise.all([
        studentsRes.json(),
        supervisorsRes.json(),
        projectsRes.json(),
        proposalsRes.json(),
        documentsRes.json(),
        milestonesRes.json(),
        evaluationsRes.json(),
        sessionsRes.json(),
        notificationsRes.json(),
        logsRes.json(),
        rubricsRes.json(),
      ])

      if (studentsData.success) setStudents(studentsData.data || [])
      if (supervisorsData.success) setSupervisors(supervisorsData.data || [])
      if (projectsData.success) setProjects(projectsData.data || [])
      if (proposalsData.success) setProposals(proposalsData.data || [])
      if (documentsData.success) setDocuments(documentsData.data || [])
      if (milestonesData.success) setMilestones(milestonesData.data || [])
      if (evaluationsData.success) setEvaluations(evaluationsData.data || [])
      if (sessionsData.success) setSessions(sessionsData.data || [])
      if (notificationsData.success) setNotifications(notificationsData.data || [])
      if (logsData.success) setSystemLogs(logsData.data || [])
      if (rubricsData.success) setRubrics(rubricsData.data || [])
    } catch (error) {
      console.error("Error refreshing data:", error)
    }
  }, [])

  useEffect(() => {
    setHasMounted(true)
  }, [])

  useEffect(() => {
    if (!hasMounted) return

    const init = async () => {
      try {
        // Only initialize database collections (without seeding)
        // Note: Seeding should only be done manually via /api/init endpoint
        
        // Check for saved user in localStorage
        const savedUser = localStorage.getItem(STORAGE_KEY)
        if (savedUser) {
          try {
            const user = JSON.parse(savedUser)

            // Verify user session with API
            const verifyRes = await fetch("/api/auth/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId: user.id, role: user.role }),
            })

            const verifyData = await verifyRes.json()

            if (verifyData.success && verifyData.user) {
              // Update with fresh user data from DB
              setCurrentUser(verifyData.user)
              localStorage.setItem(STORAGE_KEY, JSON.stringify(verifyData.user))
            } else {
              // Session invalid, clear storage
              localStorage.removeItem(STORAGE_KEY)
              setCurrentUser(null)
            }
          } catch (e) {
            console.error("Session restoration error:", e)
            localStorage.removeItem(STORAGE_KEY)
            setCurrentUser(null)
          }
        }

        // Fetch all data
        await refreshData()
      } catch (error) {
        console.error("Initialization error:", error)
      } finally {
        setIsLoading(false)
      }
    }
    init()
  }, [hasMounted, refreshData])

  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string; redirectTo?: string }> => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        })

        const data = await res.json()

        if (data.success && data.user) {
          setCurrentUser(data.user)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user))
          await refreshData()
          return { success: true, redirectTo: data.redirectTo }
        }

        return { success: false, error: data.error || "Login failed" }
      } catch (error) {
        console.error("Login error:", error)
        return { success: false, error: "Login failed. Please try again." }
      }
    },
    [refreshData],
  )

  const logout = useCallback(() => {
    setCurrentUser(null)
    localStorage.removeItem(STORAGE_KEY)
    router.push("/login")
  }, [router])

  const register = useCallback(
    async (userData: RegisterData): Promise<{ success: boolean; error?: string }> => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userData),
        })

        const data = await res.json()
        if (data.success) {
          await refreshData()
        }
        return data
      } catch (error) {
        console.error("Register error:", error)
        return { success: false, error: "Registration failed" }
      }
    },
    [refreshData],
  )

  // User CRUD
  const createUser = useCallback(
    async (userData: Partial<User>) => {
      try {
        await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userData),
        })
        await refreshData()
      } catch (error) {
        console.error("Create user error:", error)
      }
    },
    [refreshData],
  )

  const updateUser = useCallback(
    async (userId: string, userData: Partial<User>) => {
      try {
        await fetch("/api/users", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: userId, ...userData }),
        })
        await refreshData()
      } catch (error) {
        console.error("Update user error:", error)
      }
    },
    [refreshData],
  )

  const deleteUser = useCallback(
    async (userId: string, role: string) => {
      try {
        await fetch(`/api/users?id=${userId}&role=${role}`, {
          method: "DELETE",
        })
        await refreshData()
      } catch (error) {
        console.error("Delete user error:", error)
      }
    },
    [refreshData],
  )

  // Project actions
  const createProject = useCallback(
    async (projectData: Omit<Project, "id">) => {
      try {
        await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(projectData),
        })
        await refreshData()
      } catch (error) {
        console.error("Create project error:", error)
      }
    },
    [refreshData],
  )

  const updateProject = useCallback(
    async (projectId: string, updates: Partial<Project>) => {
      try {
        await fetch("/api/projects", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: projectId, ...updates }),
        })
        await refreshData()
      } catch (error) {
        console.error("Update project error:", error)
      }
    },
    [refreshData],
  )

  // Proposal actions
  const submitProposal = useCallback(
    async (proposalData: Omit<Proposal, "id" | "submittedAt" | "status">) => {
      try {
        await fetch("/api/proposals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(proposalData),
        })
        await refreshData()
      } catch (error) {
        console.error("Submit proposal error:", error)
      }
    },
    [refreshData],
  )

  const reviewProposal = useCallback(
    async (proposalId: string, status: "approved" | "rejected" | "revision_required", feedback: string) => {
      try {
        await fetch("/api/proposals", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: proposalId, status, feedback }),
        })
        await refreshData()
      } catch (error) {
        console.error("Review proposal error:", error)
      }
    },
    [refreshData],
  )

  // Document actions
  const uploadDocument = useCallback(
    async (docData: Omit<Document, "id" | "uploadedAt" | "status" | "version">) => {
      try {
        await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(docData),
        })
        await refreshData()
      } catch (error) {
        console.error("Upload document error:", error)
      }
    },
    [refreshData],
  )

  const reviewDocument = useCallback(
    async (docId: string, status: "approved" | "rejected" | "revision_required", feedback: string) => {
      try {
        await fetch("/api/documents", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: docId, status, feedback }),
        })
        await refreshData()
      } catch (error) {
        console.error("Review document error:", error)
      }
    },
    [refreshData],
  )

  // Milestone actions
  const createMilestone = useCallback(
    async (milestoneData: Omit<Milestone, "id">) => {
      try {
        await fetch("/api/milestones", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(milestoneData),
        })
        await refreshData()
      } catch (error) {
        console.error("Create milestone error:", error)
      }
    },
    [refreshData],
  )

  const updateMilestone = useCallback(
    async (milestoneId: string, updates: Partial<Milestone>) => {
      try {
        await fetch("/api/milestones", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: milestoneId, ...updates }),
        })
        await refreshData()
      } catch (error) {
        console.error("Update milestone error:", error)
      }
    },
    [refreshData],
  )

  const deleteMilestone = useCallback(
    async (milestoneId: string) => {
      try {
        await fetch(`/api/milestones?id=${milestoneId}`, {
          method: "DELETE",
        })
        await refreshData()
      } catch (error) {
        console.error("Delete milestone error:", error)
      }
    },
    [refreshData],
  )

  // Evaluation actions
  const submitEvaluation = useCallback(
    async (evalData: Omit<Evaluation, "id" | "evaluatedAt">) => {
      try {
        await fetch("/api/evaluations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(evalData),
        })
        await refreshData()
      } catch (error) {
        console.error("Submit evaluation error:", error)
      }
    },
    [refreshData],
  )

  // Session actions
  const createSession = useCallback(
    async (sessionData: Omit<Session, "id">) => {
      try {
        await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sessionData),
        })
        await refreshData()
      } catch (error) {
        console.error("Create session error:", error)
      }
    },
    [refreshData],
  )

  const updateSession = useCallback(
    async (sessionId: string, updates: Partial<Session>) => {
      try {
        await fetch("/api/sessions", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: sessionId, ...updates }),
        })
        await refreshData()
      } catch (error) {
        console.error("Update session error:", error)
      }
    },
    [refreshData],
  )

  const deleteSession = useCallback(
    async (sessionId: string) => {
      try {
        await fetch(`/api/sessions?id=${sessionId}`, {
          method: "DELETE",
        })
        await refreshData()
      } catch (error) {
        console.error("Delete session error:", error)
      }
    },
    [refreshData],
  )

  // Rubric actions
  const createRubric = useCallback(
    async (rubricData: Omit<EvaluationRubric, "id">) => {
      try {
        await fetch("/api/rubrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rubricData),
        })
        await refreshData()
      } catch (error) {
        console.error("Create rubric error:", error)
      }
    },
    [refreshData],
  )

  const updateRubric = useCallback(
    async (rubricId: string, updates: Partial<EvaluationRubric>) => {
      try {
        await fetch("/api/rubrics", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: rubricId, ...updates }),
        })
        await refreshData()
      } catch (error) {
        console.error("Update rubric error:", error)
      }
    },
    [refreshData],
  )

  const deleteRubric = useCallback(
    async (rubricId: string) => {
      try {
        await fetch(`/api/rubrics?id=${rubricId}`, {
          method: "DELETE",
        })
        await refreshData()
      } catch (error) {
        console.error("Delete rubric error:", error)
      }
    },
    [refreshData],
  )

  // Assignment action
  const assignSupervisor = useCallback(
    async (studentId: string, supervisorId: string, projectTitle: string) => {
      try {
        const res = await fetch("/api/assign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId, supervisorId, projectTitle }),
        })
        const data = await res.json()
        if (!data.success) {
          throw new Error(data.error || "Assignment failed")
        }
        await refreshData()
      } catch (error) {
        console.error("Assign supervisor error:", error)
        throw error
      }
    },
    [refreshData],
  )

  // Notification actions
  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      try {
        await fetch("/api/notifications", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: notificationId, read: true }),
        })
        await refreshData()
      } catch (error) {
        console.error("Mark notification read error:", error)
      }
    },
    [refreshData],
  )

  // Helper functions
  const getProjectsByStudent = useCallback(
    (studentId: string) => {
      return projects.find((p) => p.studentIds.includes(studentId))
    },
    [projects],
  )

  const getProjectsBySupervisor = useCallback(
    (supervisorId: string) => {
      return projects.filter((p) => p.supervisorId === supervisorId)
    },
    [projects],
  )

  const getStudentsBySupervisor = useCallback(
    (supervisorId: string) => {
      const supervisorProjects = projects.filter((p) => p.supervisorId === supervisorId)
      const studentIds = supervisorProjects.flatMap((p) => p.studentIds)
      return students.filter((s) => studentIds.includes(s.id))
    },
    [projects, students],
  )

  const getUnassignedStudents = useCallback(() => {
    return students.filter((s) => !s.supervisorId || !s.projectId)
  }, [students])

  const getPendingProposals = useCallback(() => {
    return proposals.filter((p) => p.status === "pending")
  }, [proposals])

  const getPendingDocuments = useCallback(() => {
    return documents.filter((d) => d.status === "pending_review")
  }, [documents])

  const getStudentEvaluations = useCallback(
    (studentId: string) => {
      return evaluations.filter((e) => e.studentId === studentId)
    },
    [evaluations],
  )

  const getCurrentMilestone = useCallback(() => {
    return milestones.find((m) => m.status === "in_progress")
  }, [milestones])

  const value: FYPContextType = {
    currentUser,
    isAuthenticated,
    isLoading,
    students,
    supervisors,
    projects,
    proposals,
    documents,
    milestones,
    evaluations,
    sessions,
    notifications,
    systemLogs,
    rubrics,
    refreshData,
    login,
    logout,
    register,
    createUser,
    updateUser,
    deleteUser,
    createProject,
    updateProject,
    submitProposal,
    reviewProposal,
    uploadDocument,
    reviewDocument,
    createMilestone,
    updateMilestone,
    deleteMilestone,
    submitEvaluation,
    createSession,
    updateSession,
    deleteSession,
    createRubric,
    updateRubric,
    deleteRubric,
    assignSupervisor,
    markNotificationRead,
    getProjectsByStudent,
    getProjectsBySupervisor,
    getStudentsBySupervisor,
    getUnassignedStudents,
    getPendingProposals,
    getPendingDocuments,
    getStudentEvaluations,
    getCurrentMilestone,
  }

  return <FYPContext.Provider value={value}>{children}</FYPContext.Provider>
}

export function useFYP() {
  const context = useContext(FYPContext)
  if (context === undefined) {
    throw new Error("useFYP must be used within a FYPProvider")
  }
  return context
}
