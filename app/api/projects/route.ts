import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get("studentId")
    const supervisorId = searchParams.get("supervisorId")

    let query = {}
    if (studentId) {
      query = { studentIds: studentId }
    } else if (supervisorId) {
      query = { supervisorId }
    }

    const projects = await db.collection("projects").find(query).toArray()
    return NextResponse.json({
      success: true,
      data: projects.map((p) => ({ ...p, id: p._id.toString(), _id: undefined })),
    })
  } catch (error) {
    console.error("Get projects error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const projectData = await request.json()

    const timestamp = new Date().toISOString()
    const newProject = {
      ...projectData,
      status: projectData.status || "proposal_pending",
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    const result = await db.collection("projects").insertOne(newProject)
    return NextResponse.json({
      success: true,
      data: { ...newProject, id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Create project error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json({ success: false, error: "Project ID required" }, { status: 400 })
    }

    await db
      .collection("projects")
      .updateOne({ _id: new ObjectId(id) }, { $set: { ...updates, updatedAt: new Date().toISOString() } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update project error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
