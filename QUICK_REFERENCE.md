# FYP Management System - Quick Reference

## 🚀 Quick Start Commands

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Initialize database with sample data
# Visit: http://localhost:3000/api/init
```

## 👤 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@university.edu | admin123 |
| **Coordinator** | coordinator.cs@university.edu | coord123 |
| **Supervisor** | dr.hassan@university.edu | password123 |
| **Student** | ahmed.khan@university.edu | password123 |

## 📁 File Structure

```
fyp-management-system/
├── app/                 # Next.js pages & API routes
│   ├── student/        # Student portal
│   ├── supervisor/     # Supervisor portal
│   ├── coordinator/    # Coordinator portal
│   ├── admin/          # Admin portal
│   └── api/            # Backend API routes
├── components/         # React components
│   ├── layout/        # Layout components
│   └── ui/            # UI components (shadcn/ui)
├── lib/               # Utilities & types
│   ├── types.ts       # TypeScript definitions
│   ├── data.ts        # Sample data
│   ├── mongodb.ts     # Database connection
│   ├── seed.ts        # Database seeding
│   └── fyp-context.tsx # Global state
└── public/            # Static files
```

## 🎯 User Roles & Permissions

### Student
- ✅ View own project
- ✅ Submit proposals
- ✅ Upload documents
- ✅ View evaluations
- ✅ Track milestones
- ❌ Cannot access other students' data

### Supervisor
- ✅ View assigned students
- ✅ Review proposals
- ✅ Evaluate projects
- ✅ Provide feedback
- ✅ Upload documents
- ❌ Cannot manage users

### Coordinator
- ✅ View all projects
- ✅ Manage supervisors
- ✅ Generate reports
- ✅ Monitor progress
- ✅ Approve proposals
- ❌ Cannot modify system settings

### Admin
- ✅ Full system access
- ✅ User management
- ✅ Configure sessions
- ✅ Manage rubrics
- ✅ Assign supervisors
- ✅ View system logs

## 📊 Database Collections

| Collection | Purpose |
|------------|---------|
| `students` | Student user accounts |
| `supervisors` | Supervisor profiles |
| `admins` | Admin accounts |
| `coordinators` | Coordinator accounts |
| `projects` | FYP projects |
| `proposals` | Project proposals |
| `documents` | Uploaded documents |
| `milestones` | Session milestones |
| `evaluations` | Project evaluations |
| `sessions` | Academic sessions |
| `notifications` | User notifications |
| `systemLogs` | Activity logs |
| `rubrics` | Evaluation criteria |

## 🔌 API Endpoints Reference

### Authentication
```
POST   /api/auth/login          # User login
POST   /api/auth/register       # User registration
GET    /api/auth/verify         # Verify session
```

### Users
```
GET    /api/users?role={role}   # Get users by role
POST   /api/users               # Create user
PUT    /api/users               # Update user
DELETE /api/users?id={id}       # Delete user
```

### Projects
```
GET    /api/projects                    # Get all projects
GET    /api/projects?studentId={id}     # Get student project
GET    /api/projects?supervisorId={id}  # Get supervisor projects
POST   /api/projects                    # Create project
PUT    /api/projects                    # Update project
```

### Proposals
```
GET    /api/proposals           # Get all proposals
POST   /api/proposals           # Submit proposal
PUT    /api/proposals           # Update proposal
```

### Documents
```
GET    /api/documents           # Get all documents
POST   /api/documents           # Upload document
PUT    /api/documents           # Update document
```

### Evaluations
```
GET    /api/evaluations         # Get all evaluations
POST   /api/evaluations         # Submit evaluation
```

### Milestones
```
GET    /api/milestones          # Get all milestones
POST   /api/milestones          # Create milestone
PUT    /api/milestones          # Update milestone
DELETE /api/milestones?id={id}  # Delete milestone
```

### Sessions
```
GET    /api/sessions            # Get all sessions
POST   /api/sessions            # Create session
PUT    /api/sessions            # Update session
```

### System
```
GET    /api/init                # Initialize database
GET    /api/logs                # Get system logs
GET    /api/notifications       # Get notifications
GET    /api/rubrics             # Get rubrics
```

## 🎨 Common UI Components

### Forms
```tsx
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
```

### Display
```tsx
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
```

### Feedback
```tsx
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog } from "@/components/ui/dialog"
import { toast } from "@/components/ui/use-toast"
```

### Layout
```tsx
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
```

### Custom
```tsx
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { ProgressTimeline } from "@/components/ui/progress-timeline"
import { EmptyState } from "@/components/ui/empty-state"
```

## 💾 Context API Usage

```tsx
import { useFYP } from "@/lib/fyp-context"

// In any component
const {
  // Authentication
  currentUser,
  isAuthenticated,
  login,
  logout,
  
  // Data
  students,
  supervisors,
  projects,
  proposals,
  documents,
  milestones,
  evaluations,
  
  // Actions
  createProject,
  updateProject,
  submitProposal,
  uploadDocument,
  submitEvaluation,
  
  // Helpers
  getProjectsByStudent,
  getProjectsBySupervisor,
  getStudentsBySupervisor,
  refreshData,
} = useFYP()
```

## 🔧 Common TypeScript Types

```typescript
import type {
  User,
  Student,
  Supervisor,
  Admin,
  Coordinator,
  Project,
  Proposal,
  Document,
  Milestone,
  Evaluation,
  Session,
  Notification,
  SystemLog,
  EvaluationRubric,
  UserRole,
  ProjectStatus,
  DocumentType,
  EvaluationPhase,
  MilestoneStatus,
  NotificationType,
} from "@/lib/types"
```

## 🎯 Project Statuses

```typescript
"proposal_pending"    // Waiting for proposal
"proposal_submitted"  // Proposal under review
"proposal_approved"   // Proposal accepted
"proposal_rejected"   // Proposal declined
"in_progress"        // Development phase
"mid_evaluation"     // Mid-term evaluation
"final_evaluation"   // Final evaluation
"completed"          // Project finished
```

## 📝 Document Types

```typescript
"proposal"           // Project proposal
"srs"               // Software Requirements Specification
"sds"               // Software Design Specification
"progress_report"   // Progress report
"final_report"      // Final project report
"viva_presentation" // Viva voce presentation
```

## 📊 Evaluation Phases

```typescript
"proposal_defense"   // Proposal defense
"mid_term"          // Mid-term evaluation
"final_evaluation"  // Final evaluation
"viva"              // Viva voce
```

## 🚦 Common Patterns

### Protected Route
```tsx
<DashboardLayout requiredRole="student">
  <YourComponent />
</DashboardLayout>
```

### Form with Validation
```tsx
const schema = z.object({
  field: z.string().min(5, "Minimum 5 characters"),
})

const form = useForm({
  resolver: zodResolver(schema),
})
```

### API Call
```typescript
const response = await fetch("/api/endpoint", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
})
const result = await response.json()
```

### Toast Notification
```tsx
import { toast } from "sonner"

toast.success("Success message")
toast.error("Error message")
toast.info("Info message")
```

## 🐛 Debugging Tips

### Check MongoDB Connection
```bash
# Local MongoDB
mongosh
> show dbs
> use fyp
> show collections
```

### Check API Response
```bash
# In browser DevTools Console
fetch('/api/users?role=student')
  .then(r => r.json())
  .then(console.log)
```

### Check Context State
```tsx
// In component
console.log({ currentUser, projects, students })
```

### Restart Dev Server
```bash
# Stop: Ctrl+C
# Start: pnpm dev
```

## 📦 Adding New Component

```bash
# Add shadcn/ui component
npx shadcn@latest add [component-name]

# Examples:
npx shadcn@latest add dropdown-menu
npx shadcn@latest add calendar
npx shadcn@latest add data-table
```

## 🎨 Tailwind Classes Cheatsheet

### Layout
```
flex items-center justify-between
grid grid-cols-2 gap-4
space-y-4 (vertical spacing)
```

### Colors
```
bg-background       (main background)
bg-card            (card background)
text-foreground    (main text)
text-muted-foreground (secondary text)
border             (border color)
```

### Sizing
```
h-screen w-full    (full height/width)
p-6 px-4 py-2     (padding)
gap-4 space-x-2   (spacing)
```

### Responsive
```
md:grid-cols-2     (medium screens)
lg:grid-cols-4     (large screens)
hidden md:block    (show on medium+)
```

## ⚡ Performance Tips

1. **Memoize expensive calculations**
```tsx
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data)
}, [data])
```

2. **Memoize callbacks**
```tsx
const handleClick = useCallback(() => {
  doSomething()
}, [])
```

3. **Use loading states**
```tsx
if (isLoading) return <Spinner />
if (error) return <ErrorMessage />
```

## 🔐 Security Checklist

- [ ] Validate all user inputs
- [ ] Sanitize data before database queries
- [ ] Check user permissions in API routes
- [ ] Hash passwords (currently plain text!)
- [ ] Use HTTPS in production
- [ ] Enable MongoDB authentication
- [ ] Set up CORS properly
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Use environment variables for secrets

## 📚 Resources

- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [MongoDB](https://mongodb.github.io/node-mongodb-native/)
- [TypeScript](https://www.typescriptlang.org/docs/)

## 🆘 Common Issues

### MongoDB Connection Error
```
Solution: Ensure MongoDB is running
mongod # Start MongoDB
```

### Port Already in Use
```
Solution: Kill process or change port
npx kill-port 3000
# or edit package.json: "dev": "next dev -p 3001"
```

### Module Not Found
```
Solution: Clear cache and reinstall
rm -rf .next node_modules
pnpm install
```

### Build Errors
```
Solution: Check TypeScript errors
pnpm build
# Fix reported errors
```

---

**Need more help?** Check the full documentation:
- README.md - Overview and setup
- ARCHITECTURE.md - System architecture
- DEVELOPER_GUIDE.md - Detailed development guide
- REACT_PATTERNS.md - React component patterns
