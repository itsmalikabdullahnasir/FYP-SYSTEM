import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections } from "@/lib/mongodb"

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Email and password are required" }, { status: 400 })
    }

    // Search in all user collections
    const collections = ["students", "supervisors", "admins", "coordinators"]
    let user = null
    let userRole = ""

    for (const collection of collections) {
      const found = await db.collection(collection).findOne({
        email: { $regex: new RegExp(`^${email}$`, "i") },
      })
      if (found) {
        user = found
        userRole = collection.slice(0, -1) // Remove 's' from end
        break
      }
    }

    if (!user) {
      return NextResponse.json({ success: false, error: "No account found with this email" }, { status: 401 })
    }

    // Verify password
    if (user.password !== password) {
      return NextResponse.json({ success: false, error: "Invalid password" }, { status: 401 })
    }

    // Remove password from response
    const { password: _, _id, ...userWithoutPassword } = user
    const userData = {
      ...userWithoutPassword,
      id: _id.toString(),
      role: user.role || userRole,
    }

    // Log the login
    await db.collection("systemLogs").insertOne({
      action: "USER_LOGIN",
      userId: _id.toString(),
      userName: user.name,
      userRole: userData.role,
      details: "Successful login",
      timestamp: new Date().toISOString(),
    })

    return NextResponse.json({
      success: true,
      user: userData,
      redirectTo: `/${userData.role}`,
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ success: false, error: "Login failed" }, { status: 500 })
  }
}
