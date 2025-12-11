# FYP Management System - Database Seeding Guide

## Overview
The database has been configured to automatically populate with sample data when the application initializes.

## Automatic Population

When you start the application, it will automatically:
1. Initialize MongoDB collections
2. Populate all collections with sample data from `lib/data.ts`

## Test User Credentials

### Students
All students have the password: `password123`

- **Ahmed Khan** - `ahmed.khan@university.edu`
  - Roll: CS-2021-001
  - Project: AI-Powered Medical Diagnosis System
  - Supervisor: Dr. Hassan Ali

- **Sara Malik** - `sara.malik@university.edu`
  - Roll: CS-2021-002
  - Project: AI-Powered Medical Diagnosis System (Team member)
  - Supervisor: Dr. Hassan Ali

- **Ali Raza** - `ali.raza@university.edu`
  - Roll: CS-2021-003
  - Project: Smart Campus Navigation App
  - Supervisor: Dr. Amina Tariq

- **Fatima Ahmed** - `fatima.ahmed@university.edu`
  - Roll: SE-2021-001
  - Project: Cloud-Based LMS with Analytics
  - Supervisor: Dr. Amina Tariq

- **Usman Shah** - `usman.shah@university.edu`
  - Roll: CS-2021-004
  - Project: Blockchain-Based Voting System
  - Supervisor: Dr. Farhan Mahmood

- **Ayesha Hassan** - `ayesha.hassan@university.edu`
  - Roll: SE-2021-002
  - Project: IoT-Based Smart Parking System
  - Supervisor: Dr. Farhan Mahmood

- **Bilal Iqbal** - `bilal.iqbal@university.edu` (No project assigned)
- **Zainab Ali** - `zainab.ali@university.edu` (No project assigned)

### Supervisors
All supervisors have the password: `password123`

- **Dr. Hassan Ali** - `dr.hassan@university.edu`
  - Department: Computer Science
  - Specialization: Machine Learning, Data Science, Computer Vision
  - Current Students: 2

- **Dr. Amina Tariq** - `dr.amina@university.edu`
  - Department: Software Engineering
  - Specialization: Web Development, Cloud Computing, DevOps
  - Current Students: 2

- **Dr. Farhan Mahmood** - `dr.farhan@university.edu`
  - Department: Computer Science
  - Specialization: Cybersecurity, Network Security, Blockchain
  - Current Students: 2

- **Dr. Sadia Jamil** - `dr.sadia@university.edu`
  - Department: Software Engineering
  - Specialization: Mobile Development, IoT, Embedded Systems
  - Current Students: 0

### Admin
- **System Administrator** - `admin@university.edu`
  - Password: `admin123`

### Coordinator
- **Dr. Rashid Ahmed** - `coordinator.cs@university.edu`
  - Password: `coord123`
  - Department: Computer Science

## Sample Data Included

The database is populated with:

- ✅ **8 Students** - Mix of assigned and unassigned
- ✅ **4 Supervisors** - With different specializations
- ✅ **1 Admin** - System administrator
- ✅ **1 Coordinator** - FYP coordinator
- ✅ **5 Projects** - At various stages (in_progress, proposal_approved, mid_evaluation)
- ✅ **3 Proposals** - All approved with feedback
- ✅ **6 Documents** - Including proposals, SRS, and SDS
- ✅ **4 Milestones** - For Fall 2024 session
- ✅ **4 Evaluations** - For proposal defense and mid-term
- ✅ **2 Sessions** - Fall 2024 (active) and Spring 2024
- ✅ **4 Notifications** - For students and supervisors
- ✅ **5 System Logs** - Activity tracking
- ✅ **4 Evaluation Rubrics** - For all phases

## Getting Started

1. **Make sure MongoDB is running**
   ```bash
   # Default connection: mongodb://localhost:27017/fyp
   ```

2. **Start the development server**
   ```bash
   pnpm dev
   ```

3. **Access the application**
   - Open browser at `http://localhost:3000`
   - The database will be automatically initialized on first load

4. **Login as a student**
   - Use any student email from above
   - Password: `password123`
   - You should see your assigned project

## Troubleshooting

### "Contact your department coordinator" message

If you see this message after logging in as a student, it means:
1. The database hasn't been populated yet
2. The student doesn't have a project assigned

**Solution**: The database now automatically populates on application start. If you still see this:
- Check that MongoDB is running
- Check the browser console and server logs for errors
- The `/api/init` endpoint should have been called automatically

### Manual Database Population

If automatic seeding doesn't work, you can manually trigger it:
1. Visit: `http://localhost:3000/api/init`
2. You should see: `{"success":true,"message":"Database initialized and populated with sample data"}`

## Project Structure

```
lib/
  ├── data.ts          # Sample data definitions
  ├── seed.ts          # Database seeding logic
  └── mongodb.ts       # MongoDB connection and initialization

app/
  └── api/
      └── init/
          └── route.ts # Auto-initialization endpoint
```

## Notes

- All passwords are stored in plain text for development purposes
- In production, implement proper password hashing
- The seed script clears existing data before populating
- Students with projects will see their project details immediately
- Students without projects will see the "contact coordinator" message
