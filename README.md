# FYP Management System

A comprehensive Final Year Project (FYP) management system built with Next.js 16, React 19, TypeScript, MongoDB, and shadcn/ui components.

> **New here?** Check out the **[Documentation Index (DOCS_INDEX.md)](./DOCS_INDEX.md)** for a guided tour of all available documentation.

## Features

### Multi-Role System
- **Students**: Submit proposals, upload documents, track progress, view evaluations
- **Supervisors**: Review proposals, evaluate projects, manage students, provide feedback
- **Coordinators**: Oversee all projects, generate reports, manage supervisors, monitor progress
- **Admins**: User management, system configuration, rubric setup, session management

### Core Functionality
- Project proposal submission and approval workflow
- Document management (SRS, SDS, Reports)
- Milestone tracking with timeline visualization
- Evaluation system with customizable rubrics
- Real-time notifications
- System activity logs
- Progress monitoring and analytics
- Supervisor-student assignment
- Session management

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, TypeScript
- **Styling**: Tailwind CSS 4, shadcn/ui components
- **Database**: MongoDB
- **State Management**: React Context API
- **Forms**: react-hook-form + Zod validation
- **Icons**: Lucide React
- **Charts**: Recharts
- **Theme**: next-themes (Light/Dark mode)

## Project Structure

```
FYP-SYSTEM/
├── app/                      # Next.js app directory
│   ├── admin/               # Admin dashboard pages
│   ├── coordinator/         # Coordinator dashboard pages
│   ├── supervisor/          # Supervisor dashboard pages
│   ├── student/             # Student dashboard pages
│   ├── api/                 # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── users/          # User management
│   │   ├── projects/       # Project CRUD
│   │   ├── proposals/      # Proposal management
│   │   ├── documents/      # Document handling
│   │   ├── evaluations/    # Evaluation system
│   │   ├── milestones/     # Milestone tracking
│   │   ├── sessions/       # Session management
│   │   ├── rubrics/        # Rubric configuration
│   │   ├── notifications/  # Notification system
│   │   └── logs/          # Activity logging
│   ├── login/             # Authentication pages
│   └── register/          # User registration
├── components/
│   ├── layout/           # Layout components (Sidebar, Header, Dashboard)
│   └── ui/               # Reusable UI components (shadcn/ui)
├── lib/
│   ├── types.ts          # TypeScript type definitions
│   ├── data.ts           # Sample/seed data
│   ├── mongodb.ts        # Database connection & utilities
│   ├── seed.ts           # Database seeding
│   ├── fyp-context.tsx   # Global state management
│   └── utils.ts          # Utility functions
└── public/               # Static assets
```

## Getting Started

### Prerequisites
- Node.js 20.9+ and npm/pnpm (required by Next.js 16)
- MongoDB (local or cloud instance)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd FYP-SYSTEM
```

2. **Install dependencies**
```bash
pnpm install
# or
npm install
```

3. **Configure environment variables**
Create a `.env.local` file:
```env
MONGODB_URI=mongodb://localhost:27017/fyp
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **Initialize the database**
```bash
# Start MongoDB (if local)
mongod

# The app will auto-create collections on first run
# Or manually initialize via API:
# GET http://localhost:3000/api/init
```

5. **Run the development server**
```bash
pnpm dev
# or
npm run dev
```

6. **Access the application**
Open [http://localhost:3000](http://localhost:3000)

## Default User Accounts

After database initialization, use these credentials:

### Admin
- **Email**: admin@university.edu
- **Password**: admin123

### Coordinator
- **Email**: coordinator@university.edu
- **Password**: coord123

### Sample Supervisor
- **Email**: dr.hassan@university.edu
- **Password**: password123

### Sample Student
- **Email**: ahmed.khan@university.edu
- **Password**: password123

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/verify` - Verify session

### Users
- `GET /api/users?role={role}` - Get users by role
- `POST /api/users` - Create new user
- `PUT /api/users` - Update user
- `DELETE /api/users?id={id}&role={role}` - Delete user

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects?studentId={id}` - Get student's project
- `GET /api/projects?supervisorId={id}` - Get supervisor's projects
- `POST /api/projects` - Create project
- `PUT /api/projects` - Update project

### Proposals
- `GET /api/proposals` - Get all proposals
- `POST /api/proposals` - Submit proposal
- `PUT /api/proposals` - Update proposal

### Documents
- `GET /api/documents` - Get all documents
- `POST /api/documents` - Upload document
- `PUT /api/documents` - Update document status

### Evaluations
- `GET /api/evaluations` - Get all evaluations
- `POST /api/evaluations` - Submit evaluation

### Milestones
- `GET /api/milestones` - Get all milestones
- `POST /api/milestones` - Create milestone
- `PUT /api/milestones` - Update milestone
- `DELETE /api/milestones?id={id}` - Delete milestone

### Sessions
- `GET /api/sessions` - Get all sessions
- `POST /api/sessions` - Create session
- `PUT /api/sessions` - Update session

### Rubrics
- `GET /api/rubrics` - Get all rubrics
- `POST /api/rubrics` - Create rubric
- `PUT /api/rubrics` - Update rubric

### System
- `GET /api/init` - Initialize database and seed data
- `GET /api/logs` - Get system logs
- `GET /api/notifications` - Get notifications

## UI Components

The application uses shadcn/ui components with custom extensions:
- **StatCard**: Display key metrics
- **StatusBadge**: Show project/milestone status
- **ProgressTimeline**: Visualize milestone progress
- **DataTable**: Sortable, filterable tables
- **EmptyState**: Placeholder for empty data
- **Spinner**: Loading indicators

## Key Features by Role

### Student Portal
- Dashboard with project overview and statistics
- Project details with team members and supervisor info
- Proposal submission with validation
- Document upload and version tracking
- Evaluation results viewing
- Milestone progress tracking
- Notification center

### Supervisor Portal
- Dashboard with supervised projects overview
- Student management
- Proposal review and approval
- Document review with feedback
- Evaluation submission with rubric scoring
- Progress monitoring
- Communication with students

### Coordinator Portal
- Department-wide overview and analytics
- All projects monitoring
- Supervisor workload management
- Report generation
- Approval workflows
- Session planning

### Admin Portal
- User management (CRUD operations)
- System configuration
- Rubric creation and management
- Session setup
- Student-supervisor assignment
- Activity logs review
- Notification broadcasting

## Authentication Flow

1. User enters credentials on login page
2. System validates against MongoDB (students/supervisors/admins/coordinators collections)
3. User data stored in React Context (client-side session)
4. Protected routes check authentication via `DashboardLayout`
5. Role-based access control for all pages
6. Automatic redirection based on user role

## Database Schema

### Collections
- **students**: Student user accounts and project assignments
- **supervisors**: Supervisor profiles and specializations
- **admins**: System administrator accounts
- **coordinators**: Department coordinator accounts
- **projects**: FYP project details
- **proposals**: Project proposals
- **documents**: Uploaded documents metadata
- **milestones**: Session milestones
- **evaluations**: Project evaluations and scores
- **sessions**: Academic sessions
- **notifications**: User notifications
- **systemLogs**: Activity logs
- **rubrics**: Evaluation criteria

## Deployment

### Build for Production
```bash
pnpm build
pnpm start
```

### Environment Variables for Production
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/fyp
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Deployment Platforms
- Vercel (recommended for Next.js)
- AWS, Azure, or Google Cloud
- Docker containerization supported

## Development

### Code Structure Guidelines
- Use TypeScript for type safety
- Follow React best practices (hooks, functional components)
- Use React Context for global state
- Implement error handling in API routes
- Validate user inputs with Zod schemas
- Keep components modular and reusable

### Adding New Features
1. Define types in `lib/types.ts`
2. Create API routes in `app/api/`
3. Add UI pages in appropriate role folder
4. Update context in `lib/fyp-context.tsx`
5. Create reusable components in `components/ui/`

## License

This project is licensed for educational purposes.

## Support

For issues or questions, please contact the development team.

---

Built with Next.js and React
