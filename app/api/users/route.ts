import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

// GET all users (students and supervisors)
export async function GET(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const role = searchParams.get("role")

    if (role === "student") {
      const students = await db.collection("students").find({}).toArray()
      const mappedStudents = students.map((s) => ({ ...s, id: s._id.toString(), _id: undefined, password: undefined }))
      console.log("Fetched students sample:", mappedStudents.slice(0, 2).map(s => ({ id: s.id, supervisorId: s.supervisorId, projectId: s.projectId })))
      return NextResponse.json({
        success: true,
        data: mappedStudents,
      })
    } else if (role === "supervisor") {
      const supervisors = await db.collection("supervisors").find({}).toArray()
      return NextResponse.json({
        success: true,
        data: supervisors.map((s) => ({ ...s, id: s._id.toString(), _id: undefined, password: undefined })),
      })
    } else {
      const students = await db.collection("students").find({}).toArray()
      const supervisors = await db.collection("supervisors").find({}).toArray()
      return NextResponse.json({
        success: true,
        students: students.map((s) => ({ ...s, id: s._id.toString(), _id: undefined, password: undefined })),
        supervisors: supervisors.map((s) => ({ ...s, id: s._id.toString(), _id: undefined, password: undefined })),
      })
    }
  } catch (error) {
    console.error("Get users error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

// POST - Add new user
export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const userData = await request.json()

    const { role, name, email, password, department, rollNumber, batch, designation, specialization, maxStudents } =
      userData

    if (!name || !email || !role || !department) {
      return NextResponse.json({ success: false, error: "Required fields missing" }, { status: 400 })
    }

    // Check if email exists
    const collections = ["students", "supervisors", "admins", "coordinators"]
    for (const collection of collections) {
      const existing = await db.collection(collection).findOne({
        email: { $regex: new RegExp(`^${email}$`, "i") },
      })
      if (existing) {
        return NextResponse.json({ success: false, error: "Email already exists" }, { status: 400 })
      }
    }

    const timestamp = new Date().toISOString()

    if (role === "student") {
      const newStudent = {
        name,
        email,
        password: password || "student123",
        role: "student",
        department,
        rollNumber: rollNumber || `STU-${Date.now()}`,
        batch: batch || new Date().getFullYear().toString(),
        status: "active",
        createdAt: timestamp,
      }
      const result = await db.collection("students").insertOne(newStudent)
      return NextResponse.json({
        success: true,
        data: { ...newStudent, id: result.insertedId.toString(), password: undefined },
      })
    } else if (role === "supervisor") {
      const newSupervisor = {
        name,
        email,
        password: password || "supervisor123",
        role: "supervisor",
        department,
        designation: designation || "Lecturer",
        specialization: Array.isArray(specialization) ? specialization : [specialization || department],
        maxStudents: maxStudents || 8,
        currentStudents: 0,
        status: "active",
        createdAt: timestamp,
      }
      const result = await db.collection("supervisors").insertOne(newSupervisor)
      return NextResponse.json({
        success: true,
        data: { ...newSupervisor, id: result.insertedId.toString(), password: undefined },
      })
    }

    return NextResponse.json({ success: false, error: "Invalid role" }, { status: 400 })
  } catch (error) {
    console.error("Add user error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

// DELETE - Remove user
export async function DELETE(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    const role = searchParams.get("role")

    if (!id || !role) {
      return NextResponse.json({ success: false, error: "ID and role required" }, { status: 400 })
    }

    const collection = role === "student" ? "students" : "supervisors"
    await db.collection(collection).deleteOne({ _id: new ObjectId(id) })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete user error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

// PUT - Update user
export async function PUT(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { id, role, ...updates } = await request.json()

    if (!id || !role) {
      return NextResponse.json({ success: false, error: "ID and role required" }, { status: 400 })
    }

    const collection = role === "student" ? "students" : "supervisors"
    await db
      .collection(collection)
      .updateOne({ _id: new ObjectId(id) }, { $set: { ...updates, updatedAt: new Date().toISOString() } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update user error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
