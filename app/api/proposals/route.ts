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

    const proposals = await db.collection("proposals").find(query).toArray()
    return NextResponse.json({
      success: true,
      data: proposals.map((p) => ({ ...p, id: p._id.toString(), _id: undefined })),
    })
  } catch (error) {
    console.error("Get proposals error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const proposalData = await request.json()

    const newProposal = {
      ...proposalData,
      status: "pending",
      submittedAt: new Date().toISOString(),
    }

    const result = await db.collection("proposals").insertOne(newProposal)

    // Update project status
    if (proposalData.projectId) {
      await db
        .collection("projects")
        .updateOne(
          { _id: new ObjectId(proposalData.projectId) },
          { $set: { status: "proposal_submitted", updatedAt: new Date().toISOString() } },
        )
    }

    return NextResponse.json({
      success: true,
      data: { ...newProposal, id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Create proposal error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json({ success: false, error: "Proposal ID required" }, { status: 400 })
    }

    await db
      .collection("proposals")
      .updateOne({ _id: new ObjectId(id) }, { $set: { ...updates, reviewedAt: new Date().toISOString() } })

    // If approved, update project status
    if (updates.status === "approved") {
      const proposal = await db.collection("proposals").findOne({ _id: new ObjectId(id) })
      if (proposal?.projectId) {
        await db
          .collection("projects")
          .updateOne(
            { _id: new ObjectId(proposal.projectId) },
            { $set: { status: "proposal_approved", updatedAt: new Date().toISOString() } },
          )
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update proposal error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
