import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("projectId")
    const studentId = searchParams.get("studentId")

    const query: any = {}
    if (projectId) query.projectId = projectId
    if (studentId) query.studentId = studentId

    const evaluations = await db.collection("evaluations").find(query).toArray()
    return NextResponse.json({
      success: true,
      data: evaluations.map((e) => ({ ...e, id: e._id.toString(), _id: undefined })),
    })
  } catch (error) {
    console.error("Get evaluations error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const evalData = await request.json()

    const newEval = {
      ...evalData,
      evaluatedAt: new Date().toISOString(),
    }

    const result = await db.collection("evaluations").insertOne(newEval)
    return NextResponse.json({
      success: true,
      data: { ...newEval, id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Create evaluation error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
