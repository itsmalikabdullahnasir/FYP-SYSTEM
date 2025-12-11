import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { studentId, supervisorId, projectTitle, projectDescription, domain, technologies } = await request.json()

    if (!studentId || !supervisorId) {
      return NextResponse.json({ success: false, error: "Student and Supervisor IDs required" }, { status: 400 })
    }

    // Verify student and supervisor exist using MongoDB ObjectId
    let student, supervisor
    try {
      student = await db.collection("students").findOne({ _id: new ObjectId(studentId) })
      supervisor = await db.collection("supervisors").findOne({ _id: new ObjectId(supervisorId) })
    } catch (error) {
      return NextResponse.json({ success: false, error: "Invalid student or supervisor ID format" }, { status: 400 })
    }

    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 })
    }
    if (!supervisor) {
      return NextResponse.json({ success: false, error: "Supervisor not found" }, { status: 404 })
    }

    const timestamp = new Date().toISOString()

    // Get active session
    const activeSession = await db.collection("sessions").findOne({ isActive: true })
    const sessionId = activeSession?.id || "session-2024-fall"

    // Generate project ID in consistent format
    const projectId = `proj-${Date.now()}`
    
    // Create project with string ID for consistency with seeded data
    await db.collection("projects").insertOne({
      id: projectId,
      title: projectTitle || "Untitled Project",
      description: projectDescription || "",
      domain: domain || "General",
      technologies: technologies || [],
      studentIds: [studentId],
      supervisorId,
      status: "proposal_pending",
      session: sessionId,
      createdAt: timestamp,
      updatedAt: timestamp,
    })

    // Update student with string IDs
    const studentUpdateResult = await db
      .collection("students")
      .updateOne({ _id: new ObjectId(studentId) }, { $set: { supervisorId, projectId, updatedAt: timestamp } })

    // Update supervisor's current students count
    const supervisorUpdateResult = await db
      .collection("supervisors")
      .updateOne({ _id: new ObjectId(supervisorId) }, { $inc: { currentStudents: 1 }, $set: { updatedAt: timestamp } })

    console.log("Update results:", {
      studentUpdated: studentUpdateResult.modifiedCount,
      supervisorUpdated: supervisorUpdateResult.modifiedCount,
    })

    // Add notifications
    await db.collection("notifications").insertMany([
      {
        userId: studentId,
        type: "assignment",
        title: "Supervisor Assigned",
        message: `${supervisor.name} has been assigned as your FYP supervisor.`,
        read: false,
        createdAt: timestamp,
      },
      {
        userId: supervisorId,
        type: "assignment",
        title: "New Student Assigned",
        message: `${student.name} has been assigned to you for FYP supervision.`,
        read: false,
        createdAt: timestamp,
        link: "/supervisor/students",
      },
    ])

    // Add system log
    await db.collection("systemLogs").insertOne({
      action: "SUPERVISOR_ASSIGNED",
      userId: "admin",
      userName: "Admin",
      userRole: "admin",
      details: `Assigned ${supervisor.name} as supervisor for ${student.name}`,
      timestamp,
    })

    console.log("Assignment successful:", { studentId, supervisorId, projectId })
    return NextResponse.json({ success: true, projectId })
  } catch (error) {
    console.error("Assignment error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
