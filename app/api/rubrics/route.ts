import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, initializeCollections, ObjectId } from "@/lib/mongodb"

// Default evaluation rubrics
const defaultRubrics = [
  {
    phase: "proposal_defense",
    totalMarks: 100,
    criteria: [
      {
        id: "pd-1",
        name: "Problem Statement",
        description: "Clarity and relevance of the problem",
        maxScore: 20,
        weightage: 20,
      },
      {
        id: "pd-2",
        name: "Literature Review",
        description: "Depth of background research",
        maxScore: 20,
        weightage: 20,
      },
      { id: "pd-3", name: "Objectives", description: "Clear and achievable objectives", maxScore: 20, weightage: 20 },
      { id: "pd-4", name: "Methodology", description: "Proposed approach and techniques", maxScore: 25, weightage: 25 },
      {
        id: "pd-5",
        name: "Presentation",
        description: "Communication and defense skills",
        maxScore: 15,
        weightage: 15,
      },
    ],
  },
  {
    phase: "mid_term",
    totalMarks: 100,
    criteria: [
      { id: "mt-1", name: "Progress", description: "Work completed against plan", maxScore: 30, weightage: 30 },
      {
        id: "mt-2",
        name: "Technical Implementation",
        description: "Quality of code/design",
        maxScore: 25,
        weightage: 25,
      },
      { id: "mt-3", name: "Documentation", description: "SRS/SDS quality", maxScore: 20, weightage: 20 },
      { id: "mt-4", name: "Problem Solving", description: "Handling of challenges", maxScore: 15, weightage: 15 },
      { id: "mt-5", name: "Communication", description: "Presentation and reporting", maxScore: 10, weightage: 10 },
    ],
  },
  {
    phase: "final_evaluation",
    totalMarks: 100,
    criteria: [
      { id: "fe-1", name: "Completion", description: "Project completeness", maxScore: 25, weightage: 25 },
      {
        id: "fe-2",
        name: "Technical Quality",
        description: "Code quality and architecture",
        maxScore: 25,
        weightage: 25,
      },
      { id: "fe-3", name: "Innovation", description: "Novel approaches and solutions", maxScore: 15, weightage: 15 },
      { id: "fe-4", name: "Documentation", description: "Final report quality", maxScore: 20, weightage: 20 },
      { id: "fe-5", name: "Testing", description: "Testing coverage and results", maxScore: 15, weightage: 15 },
    ],
  },
  {
    phase: "viva",
    totalMarks: 100,
    criteria: [
      {
        id: "vv-1",
        name: "Project Understanding",
        description: "Deep knowledge of the project",
        maxScore: 30,
        weightage: 30,
      },
      {
        id: "vv-2",
        name: "Technical Knowledge",
        description: "Understanding of technologies used",
        maxScore: 25,
        weightage: 25,
      },
      {
        id: "vv-3",
        name: "Defense Skills",
        description: "Answering questions confidently",
        maxScore: 20,
        weightage: 20,
      },
      { id: "vv-4", name: "Presentation", description: "Demo and presentation quality", maxScore: 15, weightage: 15 },
      { id: "vv-5", name: "Future Work", description: "Ideas for improvement", maxScore: 10, weightage: 10 },
    ],
  },
]

export async function GET() {
  try {
    await initializeCollections()
    const db = await getDatabase()

    // Check if rubrics exist, if not seed defaults
    const count = await db.collection("rubrics").countDocuments()
    if (count === 0) {
      await db.collection("rubrics").insertMany(defaultRubrics)
    }

    const rubrics = await db.collection("rubrics").find({}).toArray()
    return NextResponse.json({
      success: true,
      data: rubrics.map((r) => ({ ...r, id: r._id.toString(), _id: undefined })),
    })
  } catch (error) {
    console.error("Get rubrics error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeCollections()
    const db = await getDatabase()
    const rubricData = await request.json()

    const result = await db.collection("rubrics").insertOne(rubricData)
    return NextResponse.json({
      success: true,
      data: { ...rubricData, id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Create rubric error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json({ success: false, error: "Rubric ID required" }, { status: 400 })
    }

    await db.collection("rubrics").updateOne({ _id: new ObjectId(id) }, { $set: updates })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update rubric error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ success: false, error: "Rubric ID required" }, { status: 400 })
    }

    await db.collection("rubrics").deleteOne({ _id: new ObjectId(id) })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete rubric error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
