import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    const query: any = {}
    if (userId) query.userId = userId

    const notifications = await db.collection("notifications").find(query).sort({ createdAt: -1 }).limit(50).toArray()

    return NextResponse.json({
      success: true,
      data: notifications.map((n) => ({ ...n, id: n._id.toString(), _id: undefined })),
    })
  } catch (error) {
    console.error("Get notifications error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const notifData = await request.json()

    const newNotif = {
      ...notifData,
      read: false,
      createdAt: new Date().toISOString(),
    }

    const result = await db.collection("notifications").insertOne(newNotif)
    return NextResponse.json({
      success: true,
      data: { ...newNotif, id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Create notification error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json({ success: false, error: "Notification ID required" }, { status: 400 })
    }

    await db.collection("notifications").updateOne({ _id: new ObjectId(id) }, { $set: updates })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update notification error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
