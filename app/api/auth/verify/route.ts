import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { userId, role } = await request.json()

    if (!userId || !role) {
      return NextResponse.json({ success: false, error: "Missing user data" }, { status: 400 })
    }

    // Determine collection based on role
    const collectionMap: Record<string, string> = {
      student: "students",
      supervisor: "supervisors",
      admin: "admins",
      coordinator: "coordinators",
    }

    const collection = collectionMap[role]
    if (!collection) {
      return NextResponse.json({ success: false, error: "Invalid role" }, { status: 400 })
    }

    // Find user by ID
    let user = null
    try {
      user = await db.collection(collection).findOne({ _id: new ObjectId(userId) })
    } catch {
      // If ObjectId fails, try string match
      user = await db.collection(collection).findOne({ id: userId })
    }

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }

    // Remove password from response
    const { password: _, _id, ...userWithoutPassword } = user
    const userData = {
      ...userWithoutPassword,
      id: _id?.toString() || userId,
      role: user.role || role,
    }

    return NextResponse.json({
      success: true,
      user: userData,
    })
  } catch (error) {
    console.error("Verify session error:", error)
    return NextResponse.json({ success: false, error: "Session verification failed" }, { status: 500 })
  }
}
