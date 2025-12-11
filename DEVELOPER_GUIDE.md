# FYP Management System - Developer Guide

## Quick Start for Developers

### Prerequisites Checklist
- [x] Node.js 18+ installed
- [x] npm or pnpm package manager
- [x] MongoDB running (local or Atlas)
- [x] Git for version control
- [x] VS Code (recommended) or your preferred IDE

### Initial Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your MongoDB connection string

# 3. Start MongoDB (if local)
mongod --dbpath /path/to/your/db

# 4. Run development server
pnpm dev

# 5. Initialize database with sample data
# Open http://localhost:3000/api/init in browser
# Or use curl:
curl http://localhost:3000/api/init
```

## Project Structure Explained

### App Directory (`/app`)
```
app/
├── (auth)/              # Authentication pages
│   ├── login/          # Login page
│   ├── register/       # Registration page
│   └── reset-password/ # Password reset
│
├── student/            # Student dashboard
│   ├── page.tsx       # Dashboard home
│   ├── project/       # Project details
│   ├── proposal/      # Submit proposal
│   ├── documents/     # Upload documents
│   ├── evaluations/   # View grades
│   ├── milestones/    # Track progress
│   └── notifications/ # Notifications
│
├── supervisor/         # Supervisor dashboard
│   ├── page.tsx       # Dashboard home
│   ├── students/      # Manage students
│   ├── proposals/     # Review proposals
│   ├── documents/     # Review documents
│   ├── evaluations/   # Grade projects
│   ├── milestones/    # Track milestones
│   └── notifications/ # Notifications
│
├── coordinator/        # Coordinator dashboard
│   ├── page.tsx       # Dashboard home
│   ├── overview/      # System overview
│   ├── projects/      # All projects
│   ├── supervisors/   # Supervisor management
│   ├── reports/       # Generate reports
│   └── notifications/ # Notifications
│
├── admin/              # Admin dashboard
│   ├── page.tsx       # Dashboard home
│   ├── users/         # User management
│   ├── sessions/      # Session setup
│   ├── milestones/    # Milestone config
│   ├── rubrics/       # Rubric setup
│   ├── assign/        # Assign supervisors
│   ├── logs/          # Activity logs
│   └── notifications/ # Send notifications
│
└── api/                # API routes
    ├── auth/          # Authentication
    ├── users/         # User CRUD
    ├── projects/      # Project CRUD
    ├── proposals/     # Proposal CRUD
    ├── documents/     # Document CRUD
    ├── evaluations/   # Evaluation CRUD
    ├── milestones/    # Milestone CRUD
    ├── sessions/      # Session CRUD
    ├── rubrics/       # Rubric CRUD
    ├── notifications/ # Notifications
    ├── logs/          # Activity logs
    └── init/          # Database init
```

### Component Library (`/components`)
```
components/
├── layout/
│   ├── dashboard-layout.tsx  # Main dashboard wrapper
│   ├── header.tsx           # Page header component
│   └── sidebar.tsx          # Navigation sidebar
│
└── ui/                      # shadcn/ui components
    ├── button.tsx
    ├── card.tsx
    ├── input.tsx
    ├── table.tsx
    ├── dialog.tsx
    ├── form.tsx
    ├── select.tsx
    ├── badge.tsx
    ├── progress.tsx
    ├── stat-card.tsx        # Custom: Statistics card
    ├── status-badge.tsx     # Custom: Status indicator
    ├── progress-timeline.tsx # Custom: Timeline view
    ├── data-table.tsx       # Custom: Enhanced table
    └── empty-state.tsx      # Custom: No data placeholder
```

### Library Files (`/lib`)
```
lib/
├── types.ts          # TypeScript type definitions
├── data.ts           # Sample/seed data
├── mongodb.ts        # Database connection
├── seed.ts           # Database seeding logic
├── fyp-context.tsx   # Global state management
└── utils.ts          # Utility functions
```

## Development Workflow

### 1. Adding a New Feature

#### Example: Add "Committee Assignment" Feature

**Step 1: Define Types**
```typescript
// lib/types.ts
export interface Committee {
  id: string
  projectId: string
  chairperson: string
  members: string[]
  date: string
  venue: string
}
```

**Step 2: Create API Route**
```typescript
// app/api/committees/route.ts
import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  const db = await getDatabase()
  const committees = await db.collection("committees").find({}).toArray()
  return NextResponse.json({ success: true, data: committees })
}

export async function POST(request: NextRequest) {
  const db = await getDatabase()
  const data = await request.json()
  const result = await db.collection("committees").insertOne(data)
  return NextResponse.json({ success: true, data: { ...data, id: result.insertedId } })
}
```

**Step 3: Update Context**
```typescript
// lib/fyp-context.tsx
const [committees, setCommittees] = useState<Committee[]>([])

// Add to refreshData
const committeesRes = await fetch("/api/committees")
const committeesData = await committeesRes.json()
if (committeesData.success) setCommittees(committeesData.data)

// Add CRUD function
const createCommittee = async (data: Omit<Committee, "id">) => {
  const res = await fetch("/api/committees", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  const result = await res.json()
  if (result.success) {
    setCommittees([...committees, result.data])
  }
}
```

**Step 4: Create UI Page**
```tsx
// app/admin/committees/page.tsx
"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { useFYP } from "@/lib/fyp-context"

export default function CommitteesPage() {
  const { committees, createCommittee } = useFYP()
  
  return (
    <DashboardLayout requiredRole="admin">
      <Header title="Committees" subtitle="Manage evaluation committees" />
      {/* Your UI here */}
    </DashboardLayout>
  )
}
```

### 2. Working with Forms

Use `react-hook-form` + `zod` for form validation:

```tsx
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

const schema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  description: z.string().min(50, "Description must be at least 50 characters"),
})

type FormData = z.infer<typeof schema>

export default function ProposalForm() {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    // Handle form submission
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* Form fields */}
      </form>
    </Form>
  )
}
```

### 3. Working with the Database

#### Basic CRUD Operations

```typescript
// GET all documents
const db = await getDatabase()
const items = await db.collection("collectionName").find({}).toArray()

// GET with filter
const items = await db.collection("collectionName").find({ status: "active" }).toArray()

// GET single document
const item = await db.collection("collectionName").findOne({ _id: new ObjectId(id) })

// INSERT
const result = await db.collection("collectionName").insertOne(data)
const insertedId = result.insertedId

// UPDATE
await db.collection("collectionName").updateOne(
  { _id: new ObjectId(id) },
  { $set: updates }
)

// DELETE
await db.collection("collectionName").deleteOne({ _id: new ObjectId(id) })
```

#### Relationships (Manual References)

```typescript
// Get project with supervisor details
const project = await db.collection("projects").findOne({ _id: new ObjectId(projectId) })
const supervisor = await db.collection("supervisors").findOne({ 
  _id: new ObjectId(project.supervisorId) 
})

// Get all projects for a supervisor
const projects = await db.collection("projects")
  .find({ supervisorId: supervisorId })
  .toArray()
```

### 4. Adding New UI Components

Use shadcn/ui CLI to add components:

```bash
# Add a new component
npx shadcn@latest add [component-name]

# Examples:
npx shadcn@latest add dropdown-menu
npx shadcn@latest add calendar
npx shadcn@latest add alert-dialog
```

### 5. Styling Guidelines

#### Use Tailwind CSS classes:
```tsx
// Color scheme
bg-background      // Main background
bg-card           // Card background
text-foreground   // Main text
text-muted-foreground // Secondary text
border            // Border color

// Common patterns
className="p-6 space-y-6"  // Padding and vertical spacing
className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"  // Responsive grid
className="flex items-center justify-between"  // Flex layout
```

#### Dark mode support:
```tsx
// Automatically handled by next-themes
className="bg-white dark:bg-gray-900"
```

### 6. State Management

#### Context Usage
```tsx
// In any component
const { 
  currentUser,
  projects,
  createProject,
  updateProject 
} = useFYP()
```

#### Local State
```tsx
// For component-specific state
const [isOpen, setIsOpen] = useState(false)
const [selectedItem, setSelectedItem] = useState<Item | null>(null)
```

## Testing

### Manual Testing Checklist

#### Authentication Flow
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Register new user
- [ ] Role-based redirection
- [ ] Logout functionality
- [ ] Session persistence

#### Student Flow
- [ ] View dashboard
- [ ] Submit proposal
- [ ] Upload documents
- [ ] View evaluations
- [ ] Track milestones
- [ ] View notifications

#### Supervisor Flow
- [ ] View assigned students
- [ ] Review proposals
- [ ] Provide feedback
- [ ] Submit evaluations
- [ ] View all supervised projects

#### Admin Flow
- [ ] Create/edit users
- [ ] Manage sessions
- [ ] Configure rubrics
- [ ] Assign supervisors
- [ ] View activity logs

## Common Issues & Solutions

### Issue: MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Ensure MongoDB is running
```bash
# Start MongoDB
mongod

# Or check if service is running
brew services start mongodb-community  # Mac
sudo systemctl start mongod            # Linux
```

### Issue: Module not found
```
Error: Cannot find module '@/components/ui/button'
```
**Solution**: Install the component
```bash
npx shadcn@latest add button
```

### Issue: Type errors after adding new field
**Solution**: Update TypeScript interfaces in `lib/types.ts`

### Issue: Data not refreshing
**Solution**: Call `refreshData()` after mutations
```typescript
await createProject(data)
await refreshData()  // Refresh all data
```

### Issue: Dark mode not working
**Solution**: Ensure ThemeProvider is in root layout
```tsx
// app/layout.tsx
<ThemeProvider attribute="class" defaultTheme="system">
  {children}
</ThemeProvider>
```

## Code Style Guidelines

### TypeScript
- Always define types/interfaces
- Use `type` for unions, `interface` for objects
- Avoid `any` type
- Use optional chaining (`?.`) for nullable values

### React
- Use functional components with hooks
- Prefer `const` over `let`
- Use descriptive variable names
- Keep components small and focused
- Extract reusable logic into custom hooks

### Naming Conventions
```typescript
// Components: PascalCase
export function StudentDashboard() {}

// Variables: camelCase
const currentUser = ...

// Constants: UPPER_SNAKE_CASE
const API_BASE_URL = ...

// Types/Interfaces: PascalCase
interface User {}
type UserRole = ...

// Files: kebab-case
// student-dashboard.tsx
// use-auth.ts
```

## Git Workflow

### Branch Naming
```
feature/committee-assignment
bugfix/login-validation
hotfix/database-connection
refactor/api-structure
```

### Commit Messages
```
feat: Add committee assignment feature
fix: Resolve login validation issue
docs: Update README with setup instructions
refactor: Simplify API route structure
style: Format code with Prettier
```

## Deployment Checklist

- [ ] Update `.env.local` with production values
- [ ] Run `pnpm build` to test build
- [ ] Test all critical user flows
- [ ] Enable MongoDB authentication
- [ ] Configure CORS if needed
- [ ] Set up error monitoring (Sentry)
- [ ] Configure CI/CD pipeline
- [ ] Set up database backups
- [ ] Review security headers
- [ ] Test on different devices/browsers

## Resources

### Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [MongoDB Node Driver](https://mongodb.github.io/node-mongodb-native/)

### Tools
- [MongoDB Compass](https://www.mongodb.com/products/compass) - GUI for MongoDB
- [Postman](https://www.postman.com) - API testing
- [React DevTools](https://react.dev/learn/react-developer-tools) - Debug React

## Getting Help

### Common Commands
```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm start            # Start production server
pnpm lint             # Run ESLint

# Database
# Visit http://localhost:3000/api/init to initialize/reset DB

# Add UI component
npx shadcn@latest add [component-name]
```

### Debug Mode
```typescript
// Enable detailed logging
console.log("Debug:", { currentUser, projects })

// Check API responses in browser DevTools Network tab
```

---

Happy coding! 🚀
