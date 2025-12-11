import { MongoClient, type Db, ObjectId } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/fyp"

let client: MongoClient
let clientPromise: Promise<MongoClient>

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI)
    global._mongoClientPromise = client.connect()
  }
  clientPromise = global._mongoClientPromise
} else {
  client = new MongoClient(MONGODB_URI)
  clientPromise = client.connect()
}

export async function getDatabase(): Promise<Db> {
  const client = await clientPromise
  return client.db()
}

// Helper to convert MongoDB _id to id
export function toJSON<T extends { _id?: ObjectId }>(doc: T): Omit<T, "_id"> & { id: string } {
  const { _id, ...rest } = doc
  return { ...rest, id: _id?.toString() || "" } as Omit<T, "_id"> & { id: string }
}

// Initialize collections with indexes
export async function initializeCollections() {
  const db = await getDatabase()

  // Create collections if they don't exist
  const collections = await db.listCollections().toArray()
  const collectionNames = collections.map((c) => c.name)

  const requiredCollections = [
    "users",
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
  ]

  for (const name of requiredCollections) {
    if (!collectionNames.includes(name)) {
      await db.createCollection(name)
      console.log(`Created collection: ${name}`)
    }
  }

  // Create indexes
  await db.collection("students").createIndex({ email: 1 }, { unique: true, sparse: true })
  await db.collection("supervisors").createIndex({ email: 1 }, { unique: true, sparse: true })
  await db.collection("admins").createIndex({ email: 1 }, { unique: true, sparse: true })
  await db.collection("coordinators").createIndex({ email: 1 }, { unique: true, sparse: true })
  await db.collection("projects").createIndex({ studentIds: 1 })
  await db.collection("projects").createIndex({ supervisorId: 1 })
  await db.collection("notifications").createIndex({ userId: 1, read: 1 })
  await db.collection("systemLogs").createIndex({ timestamp: -1 })

  // Insert default admin if not exists
  const adminExists = await db.collection("admins").findOne({ email: "admin@university.edu" })
  if (!adminExists) {
    await db.collection("admins").insertOne({
      name: "System Admin",
      email: "admin@university.edu",
      password: "admin123",
      role: "admin",
      department: "Administration",
      status: "active",
      createdAt: new Date().toISOString(),
    })
    console.log("Created default admin user")
  }

  // Insert default coordinator if not exists
  const coordExists = await db.collection("coordinators").findOne({ email: "coordinator@university.edu" })
  if (!coordExists) {
    await db.collection("coordinators").insertOne({
      name: "FYP Coordinator",
      email: "coordinator@university.edu",
      password: "coord123",
      role: "coordinator",
      department: "Computer Science",
      status: "active",
      createdAt: new Date().toISOString(),
    })
    console.log("Created default coordinator user")
  }

  // Insert default session if not exists
  const sessionExists = await db.collection("sessions").findOne({ isActive: true })
  if (!sessionExists) {
    await db.collection("sessions").insertOne({
      name: "Fall 2024",
      year: 2024,
      semester: "Fall",
      startDate: "2024-09-01",
      endDate: "2025-01-15",
      isActive: true,
      milestones: [],
    })
    console.log("Created default session")
  }

  return db
}

export { clientPromise, ObjectId }
