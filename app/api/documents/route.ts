import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("projectId")
    const status = searchParams.get("status")

    const query: any = {}
    if (projectId) query.projectId = projectId
    if (status) query.status = status

    const documents = await db.collection("documents").find(query).toArray()
    return NextResponse.json({
      success: true,
      data: documents.map((d) => ({ ...d, id: d._id.toString(), _id: undefined })),
    })
  } catch (error) {
    console.error("Get documents error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const docData = await request.json()

    // Get version number
    const existingDocs = await db
      .collection("documents")
      .find({
        projectId: docData.projectId,
        type: docData.type,
      })
      .toArray()

    const newDoc = {
      ...docData,
      version: existingDocs.length + 1,
      status: "pending_review",
      uploadedAt: new Date().toISOString(),
    }

    const result = await db.collection("documents").insertOne(newDoc)
    return NextResponse.json({
      success: true,
      data: { ...newDoc, id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Create document error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json({ success: false, error: "Document ID required" }, { status: 400 })
    }

    await db
      .collection("documents")
      .updateOne({ _id: new ObjectId(id) }, { $set: { ...updates, reviewedAt: new Date().toISOString() } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update document error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
