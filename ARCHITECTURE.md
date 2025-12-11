# FYP Management System - Architecture Documentation

## System Overview

The FYP Management System is a comprehensive web application built using modern React patterns and Next.js framework. It follows a **role-based access control (RBAC)** architecture with **client-side state management** and **RESTful API** design.

## Architecture Layers

### 1. Presentation Layer (Frontend)
- **Framework**: Next.js 16 App Router
- **UI Library**: React 19
- **Component Library**: shadcn/ui (Radix UI primitives)
- **Styling**: Tailwind CSS 4
- **State Management**: React Context API

### 2. API Layer (Backend)
- **Route Handlers**: Next.js API Routes
- **Authentication**: Session-based (Context API)
- **Validation**: Zod schemas
- **Error Handling**: Try-catch with proper HTTP status codes

### 3. Data Layer
- **Database**: MongoDB
- **Driver**: Official MongoDB Node.js driver
- **Connection**: Singleton pattern with connection pooling
- **Schema**: Document-based (NoSQL)

## Design Patterns

### 1. Context API Pattern
```typescript
// Global state management via FYPContext
FYPProvider wraps the entire application
├── Authentication state (currentUser, isAuthenticated)
├── Data state (students, supervisors, projects, etc.)
├── CRUD operations (create, update, delete functions)
└── Helper functions (getProjectsByStudent, etc.)
```

### 2. Protected Routes Pattern
```typescript
// Role-based access control
<DashboardLayout requiredRole="student">
  <StudentPage />
</DashboardLayout>

// Automatic redirection if:
// - User not authenticated → /login
// - Wrong role → /{user.role}
```

### 3. API Route Structure
```
app/api/
├── [resource]/
│   ├── route.ts          # GET (list), POST (create)
│   └── [id]/route.ts     # GET (single), PUT, DELETE
```

### 4. Component Composition
```typescript
// Compound component pattern
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>
```

## Data Flow

### Authentication Flow
```
User Login
   ↓
POST /api/auth/login
   ↓
MongoDB Query (students/supervisors/admins/coordinators)
   ↓
User Data → FYPContext
   ↓
LocalStorage (persistence)
   ↓
Redirect to /{role} dashboard
```

### CRUD Operation Flow
```
User Action (e.g., Create Project)
   ↓
Context Function (createProject)
   ↓
POST /api/projects
   ↓
MongoDB Insert
   ↓
Response → Update Context State
   ↓
UI Re-renders (React)
```

### Data Fetching Strategy
```
Component Mount
   ↓
Check Context State
   ↓
If Empty → refreshData()
   ↓
Parallel API Calls (Promise.all)
   ↓
Update Context State
   ↓
Components Consume Data
```

## Database Design

### Collections Structure

#### 1. User Collections (Role-based separation)
```javascript
// students
{
  _id: ObjectId,
  email: String (unique),
  name: String,
  password: String,
  role: "student",
  department: String,
  rollNumber: String (unique),
  batch: String,
  projectId: String (ref to projects),
  supervisorId: String (ref to supervisors),
  status: "active" | "inactive",
  createdAt: ISODate
}

// supervisors
{
  _id: ObjectId,
  email: String (unique),
  name: String,
  password: String,
  role: "supervisor",
  department: String,
  designation: String,
  specialization: [String],
  maxStudents: Number,
  currentStudents: Number,
  officeHours: String,
  status: "active" | "inactive",
  createdAt: ISODate
}

// admins
{
  _id: ObjectId,
  email: String (unique),
  name: String,
  password: String,
  role: "admin",
  department: String,
  status: "active",
  createdAt: ISODate
}

// coordinators
{
  _id: ObjectId,
  email: String (unique),
  name: String,
  password: String,
  role: "coordinator",
  department: String,
  status: "active",
  createdAt: ISODate
}
```

#### 2. Project Management Collections
```javascript
// projects
{
  _id: ObjectId,
  title: String,
  description: String,
  domain: String,
  technologies: [String],
  studentIds: [String],
  supervisorId: String,
  status: "proposal_pending" | "proposal_submitted" | "proposal_approved" | 
          "proposal_rejected" | "in_progress" | "mid_evaluation" | 
          "final_evaluation" | "completed",
  session: String,
  createdAt: ISODate,
  updatedAt: ISODate
}

// proposals
{
  _id: ObjectId,
  projectId: String,
  title: String,
  problemStatement: String,
  objectives: [String],
  scope: String,
  methodology: String,
  expectedOutcomes: [String],
  timeline: String,
  submittedAt: ISODate,
  status: "pending" | "approved" | "rejected" | "revision_required",
  feedback: String,
  reviewedBy: String,
  reviewedAt: ISODate
}

// documents
{
  _id: ObjectId,
  projectId: String,
  type: "proposal" | "srs" | "sds" | "progress_report" | 
        "final_report" | "viva_presentation",
  fileName: String,
  fileUrl: String,
  version: Number,
  uploadedBy: String,
  uploadedAt: ISODate,
  status: "pending_review" | "approved" | "rejected" | "revision_required",
  feedback: String,
  reviewedBy: String,
  reviewedAt: ISODate
}
```

#### 3. Evaluation Collections
```javascript
// evaluations
{
  _id: ObjectId,
  projectId: String,
  milestoneId: String,
  phase: "proposal_defense" | "mid_term" | "final_evaluation" | "viva",
  evaluatorId: String,
  marks: Number,
  maxMarks: Number,
  rubricScores: [{
    criteriaId: String,
    criteriaName: String,
    maxScore: Number,
    score: Number,
    comments: String
  }],
  comments: String,
  recommendations: String,
  evaluatedAt: ISODate
}

// rubrics
{
  _id: ObjectId,
  phase: "proposal_defense" | "mid_term" | "final_evaluation" | "viva",
  criteria: [{
    id: String,
    name: String,
    description: String,
    maxScore: Number,
    weightage: Number
  }],
  totalMarks: Number
}
```

#### 4. Session Management Collections
```javascript
// sessions
{
  _id: ObjectId,
  name: String,
  year: Number,
  semester: "Spring" | "Fall",
  startDate: ISODate,
  endDate: ISODate,
  isActive: Boolean,
  milestones: [String]
}

// milestones
{
  _id: ObjectId,
  sessionId: String,
  name: String,
  description: String,
  phase: "proposal_defense" | "mid_term" | "final_evaluation" | "viva",
  startDate: ISODate,
  endDate: ISODate,
  weightage: Number,
  status: "upcoming" | "in_progress" | "completed" | "overdue",
  deliverables: [String]
}
```

#### 5. System Collections
```javascript
// notifications
{
  _id: ObjectId,
  userId: String,
  title: String,
  message: String,
  type: "info" | "success" | "warning" | "error" | "proposal" | 
        "document" | "evaluation" | "assignment" | "system",
  read: Boolean,
  createdAt: ISODate,
  link: String
}

// systemLogs
{
  _id: ObjectId,
  action: String,
  userId: String,
  userName: String,
  userRole: "student" | "supervisor" | "admin" | "coordinator",
  details: String,
  timestamp: ISODate,
  ipAddress: String
}
```

### Database Indexes
```javascript
// Performance optimization indexes
students: { email: 1 } (unique)
supervisors: { email: 1 } (unique)
admins: { email: 1 } (unique)
coordinators: { email: 1 } (unique)
projects: { studentIds: 1, supervisorId: 1 }
notifications: { userId: 1, read: 1 }
systemLogs: { timestamp: -1 }
```

## Component Architecture

### Layout Components
```
app/layout.tsx (Root Layout)
├── ThemeProvider (Dark/Light mode)
├── FYPProvider (Global state)
└── Toaster (Notifications)

DashboardLayout
├── Sidebar (Navigation + User info)
└── Main Content Area
    ├── Header (Page title + actions)
    └── Page Content
```

### Reusable UI Components (shadcn/ui)
- **Form Components**: Input, Textarea, Select, Checkbox, Radio, DatePicker
- **Data Display**: Card, Table, Badge, Avatar, Progress
- **Feedback**: Alert, Dialog, Toast, Skeleton
- **Navigation**: Tabs, Breadcrumb, Pagination
- **Overlay**: Modal, Drawer, Popover, Tooltip

### Custom Components
- **StatCard**: Dashboard statistics with icons
- **StatusBadge**: Color-coded status indicators
- **ProgressTimeline**: Visual milestone tracking
- **DataTable**: Enhanced table with sorting/filtering
- **EmptyState**: Placeholder for no data scenarios

## Security Considerations

### Authentication
- **Password Storage**: Plain text (⚠️ Should be hashed with bcrypt in production)
- **Session Management**: Client-side context (⚠️ Should use JWT/cookies in production)
- **Route Protection**: Role-based checks on every page

### Authorization
- **API Routes**: Check user role before operations
- **Frontend**: Hide/disable UI based on role
- **Database**: Validate user ownership of resources

### Recommendations for Production
1. Implement bcrypt password hashing
2. Use JWT tokens with httpOnly cookies
3. Add CSRF protection
4. Implement rate limiting
5. Add input sanitization
6. Use environment variables for secrets
7. Enable MongoDB authentication
8. Implement proper session timeout
9. Add audit logging
10. Use HTTPS only

## Performance Optimizations

### Frontend
1. **Code Splitting**: Automatic with Next.js App Router
2. **Image Optimization**: Next.js Image component
3. **Font Optimization**: next/font with Geist Sans & Mono
4. **CSS Optimization**: Tailwind CSS purging

### API
1. **Connection Pooling**: MongoDB singleton pattern
2. **Parallel Fetching**: Promise.all for multiple resources
3. **Selective Queries**: Project only needed fields
4. **Indexing**: Database indexes on frequently queried fields

### Database
1. **Indexes**: Created on email, userId, timestamp fields
2. **Aggregation**: Use MongoDB aggregation for reports
3. **Pagination**: Implement cursor-based pagination for large datasets
4. **Caching**: Consider Redis for frequent queries

## Scalability Considerations

### Horizontal Scaling
- Stateless API design (no server-side sessions)
- MongoDB replica sets for read scaling
- Load balancer for multiple Next.js instances

### Vertical Scaling
- Increase MongoDB connection pool size
- Optimize React re-renders with useMemo/useCallback
- Implement virtual scrolling for large lists

### Future Enhancements
1. **Real-time Updates**: WebSockets or Server-Sent Events
2. **File Storage**: AWS S3 or cloud storage instead of URLs
3. **Email Notifications**: SendGrid or similar service
4. **Search**: Elasticsearch for advanced search
5. **Analytics**: Dashboard with Chart.js/Recharts
6. **Export**: PDF generation for reports
7. **API Documentation**: Swagger/OpenAPI specs
8. **Testing**: Jest + React Testing Library
9. **CI/CD**: GitHub Actions or similar
10. **Monitoring**: Error tracking (Sentry) and analytics

## Deployment Architecture

### Recommended Stack
```
Frontend & API: Vercel/Netlify
Database: MongoDB Atlas
Storage: AWS S3 / Cloudinary
Email: SendGrid
Monitoring: Vercel Analytics + Sentry
```

### Environment Configuration
```
Development: localhost
Staging: staging.example.com
Production: app.example.com
```

### Backup Strategy
1. MongoDB Atlas automatic backups
2. Daily database dumps
3. Document version control
4. Transaction logs

## API Documentation

### Response Format
```javascript
// Success Response
{
  success: true,
  data: { /* resource data */ }
}

// Error Response
{
  success: false,
  error: "Error message"
}
```

### Status Codes
- `200`: Success
- `400`: Bad Request (validation error)
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

## Testing Strategy

### Unit Tests
- Component rendering tests
- Utility function tests
- API route tests

### Integration Tests
- User flow tests (login → dashboard → action)
- API endpoint tests
- Database operations tests

### E2E Tests
- Complete user journeys
- Cross-browser compatibility
- Mobile responsiveness

## Monitoring & Logging

### Application Logs
- API request/response logs
- Error logs with stack traces
- User activity logs (systemLogs collection)

### Performance Monitoring
- API response times
- Database query performance
- Frontend load times
- Core Web Vitals

### Alerts
- Database connection failures
- High error rates
- Slow API responses
- Failed authentication attempts

---

This architecture is designed for a university-scale FYP management system with potential for 500-1000 concurrent users during peak times.
