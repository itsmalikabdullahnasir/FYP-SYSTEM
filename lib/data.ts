// Realistic FYP Data - Single Source of Truth

import type {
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
} from "./types"

// Current Active Session
export const currentSession: Session = {
  id: "session-2024-fall",
  name: "Fall 2024",
  year: 2024,
  semester: "Fall",
  startDate: "2024-09-01",
  endDate: "2025-01-15",
  isActive: true,
  milestones: ["ms-1", "ms-2", "ms-3", "ms-4"],
}

export const sessions: Session[] = [
  currentSession,
  {
    id: "session-2024-spring",
    name: "Spring 2024",
    year: 2024,
    semester: "Spring",
    startDate: "2024-02-01",
    endDate: "2024-06-15",
    isActive: false,
    milestones: ["ms-s1", "ms-s2", "ms-s3", "ms-s4"],
  },
]

// Milestones for current session
export const milestones: Milestone[] = [
  {
    id: "ms-1",
    sessionId: "session-2024-fall",
    name: "Proposal Defense",
    description: "Submit and defend project proposal",
    phase: "proposal_defense",
    startDate: "2024-09-01",
    endDate: "2024-09-30",
    weightage: 10,
    status: "completed",
    deliverables: ["Project Proposal Document", "Proposal Presentation"],
  },
  {
    id: "ms-2",
    sessionId: "session-2024-fall",
    name: "Mid-Term Evaluation",
    description: "Submit SRS, SDS and demonstrate progress",
    phase: "mid_term",
    startDate: "2024-10-15",
    endDate: "2024-11-15",
    weightage: 30,
    status: "in_progress",
    deliverables: ["SRS Document", "SDS Document", "Working Prototype"],
  },
  {
    id: "ms-3",
    sessionId: "session-2024-fall",
    name: "Final Evaluation",
    description: "Submit final report and complete implementation",
    phase: "final_evaluation",
    startDate: "2024-12-01",
    endDate: "2024-12-20",
    weightage: 40,
    status: "upcoming",
    deliverables: ["Final Report", "Complete System", "User Manual"],
  },
  {
    id: "ms-4",
    sessionId: "session-2024-fall",
    name: "Viva Voce",
    description: "Final presentation and defense",
    phase: "viva",
    startDate: "2025-01-05",
    endDate: "2025-01-15",
    weightage: 20,
    status: "upcoming",
    deliverables: ["Viva Presentation", "Demo Video"],
  },
]

// Students
export const students: Student[] = [
  {
    id: "std-001",
    email: "ahmed.khan@university.edu",
    name: "Ahmed Khan",
    role: "student",
    department: "Computer Science",
    rollNumber: "CS-2021-001",
    batch: "2021",
    projectId: "proj-001",
    supervisorId: "sup-001",
    createdAt: "2021-09-01",
  },
  {
    id: "std-002",
    email: "sara.malik@university.edu",
    name: "Sara Malik",
    role: "student",
    department: "Computer Science",
    rollNumber: "CS-2021-002",
    batch: "2021",
    projectId: "proj-001",
    supervisorId: "sup-001",
    createdAt: "2021-09-01",
  },
  {
    id: "std-003",
    email: "ali.raza@university.edu",
    name: "Ali Raza",
    role: "student",
    department: "Computer Science",
    rollNumber: "CS-2021-003",
    batch: "2021",
    projectId: "proj-002",
    supervisorId: "sup-002",
    createdAt: "2021-09-01",
  },
  {
    id: "std-004",
    email: "fatima.ahmed@university.edu",
    name: "Fatima Ahmed",
    role: "student",
    department: "Software Engineering",
    rollNumber: "SE-2021-001",
    batch: "2021",
    projectId: "proj-003",
    supervisorId: "sup-002",
    createdAt: "2021-09-01",
  },
  {
    id: "std-005",
    email: "usman.shah@university.edu",
    name: "Usman Shah",
    role: "student",
    department: "Computer Science",
    rollNumber: "CS-2021-004",
    batch: "2021",
    projectId: "proj-004",
    supervisorId: "sup-003",
    createdAt: "2021-09-01",
  },
  {
    id: "std-006",
    email: "ayesha.hassan@university.edu",
    name: "Ayesha Hassan",
    role: "student",
    department: "Software Engineering",
    rollNumber: "SE-2021-002",
    batch: "2021",
    projectId: "proj-005",
    supervisorId: "sup-003",
    createdAt: "2021-09-01",
  },
  {
    id: "std-007",
    email: "bilal.iqbal@university.edu",
    name: "Bilal Iqbal",
    role: "student",
    department: "Computer Science",
    rollNumber: "CS-2021-005",
    batch: "2021",
    projectId: undefined,
    supervisorId: undefined,
    createdAt: "2021-09-01",
  },
  {
    id: "std-008",
    email: "zainab.ali@university.edu",
    name: "Zainab Ali",
    role: "student",
    department: "Software Engineering",
    rollNumber: "SE-2021-003",
    batch: "2021",
    projectId: undefined,
    supervisorId: undefined,
    createdAt: "2021-09-01",
  },
]

// Supervisors
export const supervisors: Supervisor[] = [
  {
    id: "sup-001",
    email: "dr.hassan@university.edu",
    name: "Dr. Hassan Ali",
    role: "supervisor",
    department: "Computer Science",
    designation: "Associate Professor",
    specialization: ["Machine Learning", "Data Science", "Computer Vision"],
    maxStudents: 6,
    currentStudents: 2,
    officeHours: "Mon, Wed 2:00 PM - 4:00 PM",
    createdAt: "2015-01-15",
  },
  {
    id: "sup-002",
    email: "dr.amina@university.edu",
    name: "Dr. Amina Tariq",
    role: "supervisor",
    department: "Software Engineering",
    designation: "Assistant Professor",
    specialization: ["Web Development", "Cloud Computing", "DevOps"],
    maxStudents: 5,
    currentStudents: 2,
    officeHours: "Tue, Thu 10:00 AM - 12:00 PM",
    createdAt: "2018-03-10",
  },
  {
    id: "sup-003",
    email: "dr.farhan@university.edu",
    name: "Dr. Farhan Mahmood",
    role: "supervisor",
    department: "Computer Science",
    designation: "Professor",
    specialization: ["Cybersecurity", "Network Security", "Blockchain"],
    maxStudents: 4,
    currentStudents: 2,
    officeHours: "Mon, Fri 11:00 AM - 1:00 PM",
    createdAt: "2010-06-01",
  },
  {
    id: "sup-004",
    email: "dr.sadia@university.edu",
    name: "Dr. Sadia Jamil",
    role: "supervisor",
    department: "Software Engineering",
    designation: "Associate Professor",
    specialization: ["Mobile Development", "IoT", "Embedded Systems"],
    maxStudents: 5,
    currentStudents: 0,
    officeHours: "Wed, Fri 3:00 PM - 5:00 PM",
    createdAt: "2016-08-20",
  },
]

// Admin Users
export const admins: Admin[] = [
  {
    id: "admin-001",
    email: "admin@university.edu",
    name: "System Administrator",
    role: "admin",
    department: "IT Department",
    createdAt: "2020-01-01",
  },
]

// FYP Coordinators
export const coordinators: Coordinator[] = [
  {
    id: "coord-001",
    email: "coordinator.cs@university.edu",
    name: "Dr. Rashid Ahmed",
    role: "coordinator",
    department: "Computer Science",
    createdAt: "2019-05-15",
  },
]

// Projects
export const projects: Project[] = [
  {
    id: "proj-001",
    title: "AI-Powered Medical Diagnosis System",
    description:
      "A machine learning-based system for preliminary diagnosis of common diseases using patient symptoms and medical history.",
    domain: "Healthcare AI",
    technologies: ["Python", "TensorFlow", "React", "FastAPI", "PostgreSQL"],
    studentIds: ["std-001", "std-002"],
    supervisorId: "sup-001",
    status: "in_progress",
    session: "session-2024-fall",
    createdAt: "2024-09-05",
    updatedAt: "2024-11-01",
  },
  {
    id: "proj-002",
    title: "Smart Campus Navigation App",
    description:
      "A mobile application with AR features to help students and visitors navigate the university campus with indoor positioning.",
    domain: "Mobile Development",
    technologies: ["Flutter", "Firebase", "ARCore", "Node.js", "MongoDB"],
    studentIds: ["std-003"],
    supervisorId: "sup-002",
    status: "in_progress",
    session: "session-2024-fall",
    createdAt: "2024-09-08",
    updatedAt: "2024-10-25",
  },
  {
    id: "proj-003",
    title: "Cloud-Based LMS with Analytics",
    description:
      "A learning management system with real-time analytics, video conferencing integration, and adaptive learning paths.",
    domain: "EdTech",
    technologies: ["Next.js", "TypeScript", "AWS", "GraphQL", "PostgreSQL"],
    studentIds: ["std-004"],
    supervisorId: "sup-002",
    status: "proposal_approved",
    session: "session-2024-fall",
    createdAt: "2024-09-10",
    updatedAt: "2024-10-15",
  },
  {
    id: "proj-004",
    title: "Blockchain-Based Voting System",
    description:
      "A secure and transparent electronic voting system using blockchain technology for university elections.",
    domain: "Blockchain",
    technologies: ["Solidity", "Ethereum", "React", "Web3.js", "Node.js"],
    studentIds: ["std-005"],
    supervisorId: "sup-003",
    status: "mid_evaluation",
    session: "session-2024-fall",
    createdAt: "2024-09-03",
    updatedAt: "2024-11-10",
  },
  {
    id: "proj-005",
    title: "IoT-Based Smart Parking System",
    description: "An IoT solution for real-time parking space detection and reservation with mobile app integration.",
    domain: "IoT",
    technologies: ["Arduino", "ESP32", "React Native", "MQTT", "Node.js"],
    studentIds: ["std-006"],
    supervisorId: "sup-003",
    status: "in_progress",
    session: "session-2024-fall",
    createdAt: "2024-09-12",
    updatedAt: "2024-10-30",
  },
]

// Proposals
export const proposals: Proposal[] = [
  {
    id: "prop-001",
    projectId: "proj-001",
    title: "AI-Powered Medical Diagnosis System",
    problemStatement:
      "Early and accurate disease diagnosis is crucial for effective treatment. However, access to specialized medical professionals is limited in many areas. This project aims to develop an AI-powered system that can assist in preliminary diagnosis.",
    objectives: [
      "Develop a machine learning model for disease prediction with 85%+ accuracy",
      "Create a user-friendly interface for symptom input and result visualization",
      "Implement secure patient data management compliant with healthcare standards",
      "Integrate with existing hospital management systems via APIs",
    ],
    scope:
      "The system will focus on 50 common diseases with well-documented symptom patterns. It will not replace professional medical diagnosis but serve as a preliminary screening tool.",
    methodology:
      "Agile development methodology with 2-week sprints. Machine learning pipeline using TensorFlow for model training. React frontend with FastAPI backend.",
    expectedOutcomes: [
      "Functional web application for disease prediction",
      "Trained ML model with documented accuracy metrics",
      "API documentation for integration",
      "User manual and deployment guide",
    ],
    timeline: "4 months - September 2024 to January 2025",
    submittedAt: "2024-09-15",
    status: "approved",
    feedback:
      "Excellent proposal with clear objectives and methodology. Approved with minor suggestions to include data privacy measures.",
    reviewedBy: "sup-001",
    reviewedAt: "2024-09-20",
  },
  {
    id: "prop-002",
    projectId: "proj-002",
    title: "Smart Campus Navigation App",
    problemStatement:
      "New students and visitors often struggle to navigate the large university campus, especially for indoor locations like specific classrooms and offices.",
    objectives: [
      "Develop a mobile app with real-time indoor navigation",
      "Implement AR-based direction overlay for intuitive navigation",
      "Create a searchable database of all campus locations",
      "Enable real-time event and class schedule integration",
    ],
    scope:
      "The app will cover the main campus buildings including all academic blocks, library, and administrative buildings. Outdoor areas will use GPS while indoor areas will use beacon-based positioning.",
    methodology:
      "Cross-platform development using Flutter. Firebase for backend services. Beacon infrastructure for indoor positioning.",
    expectedOutcomes: [
      "Mobile app for Android and iOS",
      "Indoor positioning system with 2-meter accuracy",
      "Admin panel for location management",
      "Integration APIs for university systems",
    ],
    timeline: "4 months - September 2024 to January 2025",
    submittedAt: "2024-09-18",
    status: "approved",
    feedback: "Good project idea. Please ensure beacon placement plan is included in the implementation phase.",
    reviewedBy: "sup-002",
    reviewedAt: "2024-09-25",
  },
  {
    id: "prop-003",
    projectId: "proj-003",
    title: "Cloud-Based LMS with Analytics",
    problemStatement:
      "Existing LMS solutions lack comprehensive analytics and adaptive learning features that can help identify struggling students early and personalize their learning experience.",
    objectives: [
      "Build a cloud-native LMS with real-time analytics dashboard",
      "Implement adaptive learning paths based on student performance",
      "Integrate video conferencing for live classes",
      "Develop predictive analytics for student success indicators",
    ],
    scope:
      "The LMS will support course management, assignments, quizzes, video lectures, and live sessions. Analytics will cover engagement metrics, performance trends, and predictive indicators.",
    methodology:
      "Modern web development with Next.js and TypeScript. AWS infrastructure for scalability. GraphQL for efficient data fetching.",
    expectedOutcomes: [
      "Fully functional LMS platform",
      "Analytics dashboard with actionable insights",
      "Documentation and user guides",
      "Performance benchmarks and scalability reports",
    ],
    timeline: "4 months - September 2024 to January 2025",
    submittedAt: "2024-09-20",
    status: "approved",
    feedback: "Comprehensive proposal. Consider adding a section on data security and GDPR compliance.",
    reviewedBy: "sup-002",
    reviewedAt: "2024-09-28",
  },
]

// Documents
export const documents: Document[] = [
  {
    id: "doc-001",
    projectId: "proj-001",
    type: "proposal",
    fileName: "AI_Medical_Diagnosis_Proposal_v2.pdf",
    fileUrl: "/documents/proj-001/proposal_v2.pdf",
    version: 2,
    uploadedBy: "std-001",
    uploadedAt: "2024-09-15",
    status: "approved",
    feedback: "Well-structured proposal document.",
    reviewedBy: "sup-001",
    reviewedAt: "2024-09-20",
  },
  {
    id: "doc-002",
    projectId: "proj-001",
    type: "srs",
    fileName: "AI_Medical_Diagnosis_SRS_v1.pdf",
    fileUrl: "/documents/proj-001/srs_v1.pdf",
    version: 1,
    uploadedBy: "std-002",
    uploadedAt: "2024-10-20",
    status: "pending_review",
  },
  {
    id: "doc-003",
    projectId: "proj-002",
    type: "proposal",
    fileName: "Campus_Navigation_Proposal.pdf",
    fileUrl: "/documents/proj-002/proposal_v1.pdf",
    version: 1,
    uploadedBy: "std-003",
    uploadedAt: "2024-09-18",
    status: "approved",
    feedback: "Good proposal. Proceed with implementation.",
    reviewedBy: "sup-002",
    reviewedAt: "2024-09-25",
  },
  {
    id: "doc-004",
    projectId: "proj-002",
    type: "srs",
    fileName: "Campus_Navigation_SRS.pdf",
    fileUrl: "/documents/proj-002/srs_v1.pdf",
    version: 1,
    uploadedBy: "std-003",
    uploadedAt: "2024-10-25",
    status: "approved",
    feedback: "Comprehensive SRS document.",
    reviewedBy: "sup-002",
    reviewedAt: "2024-10-30",
  },
  {
    id: "doc-005",
    projectId: "proj-004",
    type: "srs",
    fileName: "Blockchain_Voting_SRS_v2.pdf",
    fileUrl: "/documents/proj-004/srs_v2.pdf",
    version: 2,
    uploadedBy: "std-005",
    uploadedAt: "2024-10-28",
    status: "approved",
    reviewedBy: "sup-003",
    reviewedAt: "2024-11-05",
  },
  {
    id: "doc-006",
    projectId: "proj-004",
    type: "sds",
    fileName: "Blockchain_Voting_SDS.pdf",
    fileUrl: "/documents/proj-004/sds_v1.pdf",
    version: 1,
    uploadedBy: "std-005",
    uploadedAt: "2024-11-08",
    status: "pending_review",
  },
]

// Evaluations
export const evaluations: Evaluation[] = [
  {
    id: "eval-001",
    projectId: "proj-001",
    milestoneId: "ms-1",
    phase: "proposal_defense",
    evaluatorId: "sup-001",
    marks: 8.5,
    maxMarks: 10,
    rubricScores: [
      {
        criteriaId: "r1",
        criteriaName: "Problem Definition",
        maxScore: 2,
        score: 1.8,
        comments: "Well-defined problem",
      },
      {
        criteriaId: "r2",
        criteriaName: "Literature Review",
        maxScore: 2,
        score: 1.7,
        comments: "Good coverage of existing solutions",
      },
      { criteriaId: "r3", criteriaName: "Methodology", maxScore: 2, score: 1.8, comments: "Clear methodology" },
      {
        criteriaId: "r4",
        criteriaName: "Feasibility",
        maxScore: 2,
        score: 1.7,
        comments: "Achievable within timeline",
      },
      {
        criteriaId: "r5",
        criteriaName: "Presentation",
        maxScore: 2,
        score: 1.5,
        comments: "Good but could improve visuals",
      },
    ],
    comments: "Strong proposal with clear objectives. The team demonstrated good understanding of the problem domain.",
    recommendations: "Consider adding more details about data collection strategy.",
    evaluatedAt: "2024-09-28",
  },
  {
    id: "eval-002",
    projectId: "proj-002",
    milestoneId: "ms-1",
    phase: "proposal_defense",
    evaluatorId: "sup-002",
    marks: 8.0,
    maxMarks: 10,
    rubricScores: [
      { criteriaId: "r1", criteriaName: "Problem Definition", maxScore: 2, score: 1.7 },
      { criteriaId: "r2", criteriaName: "Literature Review", maxScore: 2, score: 1.5 },
      { criteriaId: "r3", criteriaName: "Methodology", maxScore: 2, score: 1.6 },
      { criteriaId: "r4", criteriaName: "Feasibility", maxScore: 2, score: 1.7 },
      { criteriaId: "r5", criteriaName: "Presentation", maxScore: 2, score: 1.5 },
    ],
    comments: "Good project idea with practical application. Indoor positioning system needs more research.",
    evaluatedAt: "2024-09-30",
  },
  {
    id: "eval-003",
    projectId: "proj-004",
    milestoneId: "ms-1",
    phase: "proposal_defense",
    evaluatorId: "sup-003",
    marks: 9.0,
    maxMarks: 10,
    rubricScores: [
      { criteriaId: "r1", criteriaName: "Problem Definition", maxScore: 2, score: 1.9 },
      { criteriaId: "r2", criteriaName: "Literature Review", maxScore: 2, score: 1.8 },
      { criteriaId: "r3", criteriaName: "Methodology", maxScore: 2, score: 1.8 },
      { criteriaId: "r4", criteriaName: "Feasibility", maxScore: 2, score: 1.8 },
      { criteriaId: "r5", criteriaName: "Presentation", maxScore: 2, score: 1.7 },
    ],
    comments: "Excellent proposal. Blockchain implementation plan is well thought out.",
    evaluatedAt: "2024-09-29",
  },
  {
    id: "eval-004",
    projectId: "proj-004",
    milestoneId: "ms-2",
    phase: "mid_term",
    evaluatorId: "sup-003",
    marks: 25,
    maxMarks: 30,
    rubricScores: [
      { criteriaId: "r1", criteriaName: "SRS Quality", maxScore: 6, score: 5.5 },
      { criteriaId: "r2", criteriaName: "SDS Quality", maxScore: 6, score: 5.0 },
      { criteriaId: "r3", criteriaName: "Implementation Progress", maxScore: 10, score: 8.0 },
      { criteriaId: "r4", criteriaName: "Demo Quality", maxScore: 4, score: 3.5 },
      { criteriaId: "r5", criteriaName: "Team Collaboration", maxScore: 4, score: 3.0 },
    ],
    comments: "Good progress on blockchain implementation. Smart contract is functional.",
    recommendations: "Focus on frontend development and user experience for final phase.",
    evaluatedAt: "2024-11-10",
  },
]

// Evaluation Rubrics
export const evaluationRubrics: EvaluationRubric[] = [
  {
    id: "rubric-proposal",
    phase: "proposal_defense",
    totalMarks: 10,
    criteria: [
      {
        id: "r1",
        name: "Problem Definition",
        description: "Clarity and relevance of the problem statement",
        maxScore: 2,
        weightage: 20,
      },
      {
        id: "r2",
        name: "Literature Review",
        description: "Coverage of existing solutions and research",
        maxScore: 2,
        weightage: 20,
      },
      {
        id: "r3",
        name: "Methodology",
        description: "Appropriateness and clarity of proposed methodology",
        maxScore: 2,
        weightage: 20,
      },
      { id: "r4", name: "Feasibility", description: "Technical and timeline feasibility", maxScore: 2, weightage: 20 },
      {
        id: "r5",
        name: "Presentation",
        description: "Quality of presentation and defense",
        maxScore: 2,
        weightage: 20,
      },
    ],
  },
  {
    id: "rubric-mid",
    phase: "mid_term",
    totalMarks: 30,
    criteria: [
      {
        id: "r1",
        name: "SRS Quality",
        description: "Completeness and quality of SRS document",
        maxScore: 6,
        weightage: 20,
      },
      {
        id: "r2",
        name: "SDS Quality",
        description: "Completeness and quality of SDS document",
        maxScore: 6,
        weightage: 20,
      },
      {
        id: "r3",
        name: "Implementation Progress",
        description: "Progress on implementation milestones",
        maxScore: 10,
        weightage: 33,
      },
      { id: "r4", name: "Demo Quality", description: "Quality of progress demonstration", maxScore: 4, weightage: 14 },
      {
        id: "r5",
        name: "Team Collaboration",
        description: "Evidence of teamwork and collaboration",
        maxScore: 4,
        weightage: 13,
      },
    ],
  },
  {
    id: "rubric-final",
    phase: "final_evaluation",
    totalMarks: 40,
    criteria: [
      {
        id: "r1",
        name: "Final Report",
        description: "Quality and completeness of final report",
        maxScore: 10,
        weightage: 25,
      },
      {
        id: "r2",
        name: "System Functionality",
        description: "All features working as specified",
        maxScore: 15,
        weightage: 37.5,
      },
      {
        id: "r3",
        name: "Code Quality",
        description: "Clean, documented, and maintainable code",
        maxScore: 8,
        weightage: 20,
      },
      {
        id: "r4",
        name: "User Interface",
        description: "Quality of user interface and experience",
        maxScore: 4,
        weightage: 10,
      },
      {
        id: "r5",
        name: "Documentation",
        description: "User manual and technical documentation",
        maxScore: 3,
        weightage: 7.5,
      },
    ],
  },
  {
    id: "rubric-viva",
    phase: "viva",
    totalMarks: 20,
    criteria: [
      {
        id: "r1",
        name: "Technical Knowledge",
        description: "Understanding of implemented technologies",
        maxScore: 8,
        weightage: 40,
      },
      {
        id: "r2",
        name: "Problem Solving",
        description: "Ability to answer technical questions",
        maxScore: 5,
        weightage: 25,
      },
      {
        id: "r3",
        name: "Presentation Skills",
        description: "Quality of final presentation",
        maxScore: 4,
        weightage: 20,
      },
      {
        id: "r4",
        name: "Future Work",
        description: "Understanding of limitations and future scope",
        maxScore: 3,
        weightage: 15,
      },
    ],
  },
]

// Notifications
export const notifications: Notification[] = [
  {
    id: "notif-001",
    userId: "std-001",
    title: "SRS Document Submitted",
    message: "Your SRS document has been submitted successfully and is pending review.",
    type: "success",
    read: true,
    createdAt: "2024-10-20T10:30:00Z",
    link: "/student/documents",
  },
  {
    id: "notif-002",
    userId: "std-001",
    title: "Mid-Term Evaluation Approaching",
    message: "Mid-term evaluation deadline is in 2 weeks. Please ensure all documents are submitted.",
    type: "warning",
    read: false,
    createdAt: "2024-11-01T09:00:00Z",
    link: "/student/milestones",
  },
  {
    id: "notif-003",
    userId: "sup-001",
    title: "New Document Submitted",
    message: "Ahmed Khan has submitted SRS document for review.",
    type: "info",
    read: false,
    createdAt: "2024-10-20T10:30:00Z",
    link: "/supervisor/documents",
  },
  {
    id: "notif-004",
    userId: "sup-002",
    title: "Pending Proposal Review",
    message: "You have 2 pending proposal reviews.",
    type: "warning",
    read: false,
    createdAt: "2024-10-15T14:00:00Z",
    link: "/supervisor/proposals",
  },
]

// System Logs
export const systemLogs: SystemLog[] = [
  {
    id: "log-001",
    action: "USER_LOGIN",
    userId: "std-001",
    userName: "Ahmed Khan",
    userRole: "student",
    details: "Successful login from Chrome browser",
    timestamp: "2024-11-15T08:30:00Z",
    ipAddress: "192.168.1.100",
  },
  {
    id: "log-002",
    action: "DOCUMENT_UPLOAD",
    userId: "std-001",
    userName: "Ahmed Khan",
    userRole: "student",
    details: "Uploaded SRS document v1 for project AI Medical Diagnosis",
    timestamp: "2024-11-14T14:20:00Z",
    ipAddress: "192.168.1.100",
  },
  {
    id: "log-003",
    action: "EVALUATION_SUBMITTED",
    userId: "sup-003",
    userName: "Dr. Farhan Mahmood",
    userRole: "supervisor",
    details: "Submitted mid-term evaluation for Blockchain Voting System",
    timestamp: "2024-11-10T16:45:00Z",
    ipAddress: "192.168.1.50",
  },
  {
    id: "log-004",
    action: "SUPERVISOR_ASSIGNED",
    userId: "admin-001",
    userName: "System Administrator",
    userRole: "admin",
    details: "Assigned Dr. Hassan Ali as supervisor for project AI Medical Diagnosis",
    timestamp: "2024-09-05T10:00:00Z",
    ipAddress: "192.168.1.1",
  },
  {
    id: "log-005",
    action: "MILESTONE_CREATED",
    userId: "admin-001",
    userName: "System Administrator",
    userRole: "admin",
    details: 'Created milestone "Mid-Term Evaluation" for Fall 2024 session',
    timestamp: "2024-08-25T11:30:00Z",
    ipAddress: "192.168.1.1",
  },
]

// Helper functions to get related data
export function getStudentsByProject(projectId: string): Student[] {
  return students.filter((s) => s.projectId === projectId)
}

export function getProjectsBySupervisor(supervisorId: string): Project[] {
  return projects.filter((p) => p.supervisorId === supervisorId)
}

export function getDocumentsByProject(projectId: string): Document[] {
  return documents.filter((d) => d.projectId === projectId)
}

export function getEvaluationsByProject(projectId: string): Evaluation[] {
  return evaluations.filter((e) => e.projectId === projectId)
}

export function getProposalByProject(projectId: string): Proposal | undefined {
  return proposals.find((p) => p.projectId === projectId)
}

export function getSupervisorById(supervisorId: string): Supervisor | undefined {
  return supervisors.find((s) => s.id === supervisorId)
}

export function getStudentById(studentId: string): Student | undefined {
  return students.find((s) => s.id === studentId)
}

export function getProjectById(projectId: string): Project | undefined {
  return projects.find((p) => p.id === projectId)
}

export function getNotificationsByUser(userId: string): Notification[] {
  return notifications.filter((n) => n.userId === userId)
}

export function getMilestoneById(milestoneId: string): Milestone | undefined {
  return milestones.find((m) => m.id === milestoneId)
}
