import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get("sessionId")

    const query: any = {}
    if (sessionId) query.sessionId = sessionId

    const milestones = await db.collection("milestones").find(query).toArray()
    return NextResponse.json({
      success: true,
      data: milestones.map((m) => ({ ...m, id: m._id.toString(), _id: undefined })),
    })
  } catch (error) {
    console.error("Get milestones error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const milestoneData = await request.json()

    const result = await db.collection("milestones").insertOne(milestoneData)
    return NextResponse.json({
      success: true,
      data: { ...milestoneData, id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Create milestone error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json({ success: false, error: "Milestone ID required" }, { status: 400 })
    }

    await db.collection("milestones").updateOne({ _id: new ObjectId(id) }, { $set: updates })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update milestone error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ success: false, error: "Milestone ID required" }, { status: 400 })
    }

    await db.collection("milestones").deleteOne({ _id: new ObjectId(id) })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete milestone error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
