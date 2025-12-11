import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

export async function GET() {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const sessions = await db.collection("sessions").find({}).toArray()
    return NextResponse.json({
      success: true,
      data: sessions.map((s) => ({ ...s, id: s._id.toString(), _id: undefined })),
    })
  } catch (error) {
    console.error("Get sessions error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const sessionData = await request.json()

    // Deactivate other sessions if this one is active
    if (sessionData.isActive) {
      await db.collection("sessions").updateMany({}, { $set: { isActive: false } })
    }

    const result = await db.collection("sessions").insertOne(sessionData)
    return NextResponse.json({
      success: true,
      data: { ...sessionData, id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Create session error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json({ success: false, error: "Session ID required" }, { status: 400 })
    }

    // Deactivate other sessions if this one is being set to active
    if (updates.isActive) {
      await db.collection("sessions").updateMany({ _id: { $ne: new ObjectId(id) } }, { $set: { isActive: false } })
    }

    await db.collection("sessions").updateOne({ _id: new ObjectId(id) }, { $set: updates })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update session error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ success: false, error: "Session ID required" }, { status: 400 })
    }

    await db.collection("sessions").deleteOne({ _id: new ObjectId(id) })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete session error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
