import { NextResponse } from "next/server"
import { initializeCollections } from "@/lib/mongodb"
import { seedDatabase } from "@/lib/seed"

export async function GET(request: Request) {
  try {
    await initializeCollections()
    
    // Only seed if explicitly requested with ?seed=true parameter
    const { searchParams } = new URL(request.url)
    const shouldSeed = searchParams.get("seed") === "true"
    const shouldClear = searchParams.get("clear") === "true"
    
    if (shouldSeed) {
      // Only clear data if both seed=true AND clear=true are present
      await seedDatabase(shouldClear)
      const message = shouldClear 
        ? "Database cleared and reseeded with sample data" 
        : "Sample data added to database (existing data preserved)"
      return NextResponse.json({ success: true, message })
    }
    
    return NextResponse.json({ success: true, message: "Database collections initialized" })
  } catch (error) {
    console.error("Init error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
