import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections } from "@/lib/mongodb"

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { name, email, password, role, department, rollNumber, specialization, designation } = await request.json()

    if (!name || !email || !password || !role || !department) {
      return NextResponse.json({ success: false, error: "All fields are required" }, { status: 400 })
    }

    // Check if email already exists in any collection
    const collections = ["students", "supervisors", "admins", "coordinators"]
    for (const collection of collections) {
      const existing = await db.collection(collection).findOne({
        email: { $regex: new RegExp(`^${email}$`, "i") },
      })
      if (existing) {
        return NextResponse.json(
          { success: false, error: "An account with this email already exists" },
          { status: 400 },
        )
      }
    }

    const timestamp = new Date().toISOString()

    if (role === "student") {
      const newStudent = {
        name,
        email,
        password,
        role: "student",
        department,
        rollNumber: rollNumber || "",
        batch: new Date().getFullYear().toString(),
        status: "active",
        createdAt: timestamp,
        registeredAt: timestamp,
      }
      const result = await db.collection("students").insertOne(newStudent)

      // Add notification for admin
      await db.collection("notifications").insertOne({
        userId: "admin",
        type: "system",
        title: "New Student Registration",
        message: `${name} has registered as a student.`,
        read: false,
        createdAt: timestamp,
      })

      return NextResponse.json({
        success: true,
        user: { ...newStudent, id: result.insertedId.toString(), password: undefined },
      })
    } else if (role === "supervisor") {
      const newSupervisor = {
        name,
        email,
        password,
        role: "supervisor",
        department,
        designation: designation || "Lecturer",
        specialization: specialization ? [specialization] : [department],
        maxStudents: 8,
        currentStudents: 0,
        status: "active",
        createdAt: timestamp,
        registeredAt: timestamp,
      }
      const result = await db.collection("supervisors").insertOne(newSupervisor)

      // Add notification for admin
      await db.collection("notifications").insertOne({
        userId: "admin",
        type: "system",
        title: "New Supervisor Registration",
        message: `${name} has registered as a supervisor.`,
        read: false,
        createdAt: timestamp,
      })

      return NextResponse.json({
        success: true,
        user: { ...newSupervisor, id: result.insertedId.toString(), password: undefined },
      })
    }

    return NextResponse.json({ success: false, error: "Invalid role" }, { status: 400 })
  } catch (error) {
    console.error("Register error:", error)
    return NextResponse.json({ success: false, error: "Registration failed" }, { status: 500 })
  }
}
