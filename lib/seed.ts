import { getDatabase } from "./mongodb"
import {
  students,
  supervisors,
  admins,
  coordinators,
  projects,
  proposals,
  documents,
  milestones,
  evaluations,
  sessions,
  notifications,
  systemLogs,
  evaluationRubrics,
} from "./data"

export async function seedDatabase(clearExisting: boolean = false) {
  try {
    const db = await getDatabase()

    const collections = [
      "students",
      "supervisors",
      "admins",
      "coordinators",
      "projects",
      "proposals",
      "documents",
      "milestones",
      "evaluations",
      "sessions",
      "notifications",
      "systemLogs",
      "rubrics",
    ]

    // Only clear existing data if explicitly requested
    if (clearExisting) {
      console.log("⚠️  WARNING: Clearing existing data...")
      for (const collectionName of collections) {
        await db.collection(collectionName).deleteMany({})
      }
      console.log("✓ Existing data cleared")
    } else {
      console.log("Seeding database (preserving existing data)...")
    }

    // Seed students
    if (students.length > 0) {
      const studentDocs = students.map((s) => ({
        ...s,
        password: "password123", // Default password for all students
        status: "active",
      }))
      await db.collection("students").insertMany(studentDocs)
      console.log(`✓ Seeded ${students.length} students`)
    }

    // Seed supervisors
    if (supervisors.length > 0) {
      const supervisorDocs = supervisors.map((s) => ({
        ...s,
        password: "password123", // Default password for all supervisors
        status: "active",
      }))
      await db.collection("supervisors").insertMany(supervisorDocs)
      console.log(`✓ Seeded ${supervisors.length} supervisors`)
    }

    // Seed admins
    if (admins.length > 0) {
      const adminDocs = admins.map((a) => ({
        ...a,
        password: "admin123",
        status: "active",
      }))
      await db.collection("admins").insertMany(adminDocs)
      console.log(`✓ Seeded ${admins.length} admins`)
    }

    // Seed coordinators
    if (coordinators.length > 0) {
      const coordinatorDocs = coordinators.map((c) => ({
        ...c,
        password: "coord123",
        status: "active",
      }))
      await db.collection("coordinators").insertMany(coordinatorDocs)
      console.log(`✓ Seeded ${coordinators.length} coordinators`)
    }

    // Seed sessions
    if (sessions.length > 0) {
      await db.collection("sessions").insertMany(sessions)
      console.log(`✓ Seeded ${sessions.length} sessions`)
    }

    // Seed projects
    if (projects.length > 0) {
      await db.collection("projects").insertMany(projects)
      console.log(`✓ Seeded ${projects.length} projects`)
    }

    // Seed proposals
    if (proposals.length > 0) {
      await db.collection("proposals").insertMany(proposals)
      console.log(`✓ Seeded ${proposals.length} proposals`)
    }

    // Seed documents
    if (documents.length > 0) {
      await db.collection("documents").insertMany(documents)
      console.log(`✓ Seeded ${documents.length} documents`)
    }

    // Seed milestones
    if (milestones.length > 0) {
      await db.collection("milestones").insertMany(milestones)
      console.log(`✓ Seeded ${milestones.length} milestones`)
    }

    // Seed evaluations
    if (evaluations.length > 0) {
      await db.collection("evaluations").insertMany(evaluations)
      console.log(`✓ Seeded ${evaluations.length} evaluations`)
    }

    // Seed notifications
    if (notifications.length > 0) {
      await db.collection("notifications").insertMany(notifications)
      console.log(`✓ Seeded ${notifications.length} notifications`)
    }

    // Seed system logs
    if (systemLogs.length > 0) {
      await db.collection("systemLogs").insertMany(systemLogs)
      console.log(`✓ Seeded ${systemLogs.length} system logs`)
    }

    // Seed rubrics
    if (evaluationRubrics.length > 0) {
      await db.collection("rubrics").insertMany(evaluationRubrics)
      console.log(`✓ Seeded ${evaluationRubrics.length} evaluation rubrics`)
    }

    console.log("\n✅ Database seeding completed successfully!")
    return { success: true, message: "Database populated with sample data" }
  } catch (error) {
    console.error("❌ Database seeding failed:", error)
    throw error
  }
}
