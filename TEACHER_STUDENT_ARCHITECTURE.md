# Teacher-Student Task System Architecture

## Goal

Extend the current Smart Task Manager from a single-user planner into a role-based classroom workflow where:

- teachers create and assign work
- students receive and complete assigned tasks
- teachers review student progress and submissions
- both roles keep personal productivity features where useful

This design keeps the current MERN stack and evolves the existing task/auth system instead of replacing it.

## Product Direction

The app should support two modes:

1. Personal productivity mode
   Teachers and students can still create private tasks for themselves.
2. Classroom assignment mode
   Teachers assign work to students and track progress across a classroom.

That means the system needs both:

- self-managed tasks
- teacher-assigned tasks

## Core Roles

### User Roles

Add a `role` field to the `User` model:

```js
role: {
  type: String,
  enum: ['teacher', 'student'],
  default: 'student',
}
```

### Role Rules

- `teacher`
  Can create classes, invite students, assign tasks, view student progress, and review submissions.
- `student`
  Can join classes, view assigned work, submit progress, and manage personal tasks.

## Recommended Data Model

## 1. User

Current `User` should evolve into:

```js
{
  name: String,
  email: String,
  password: String,
  role: 'teacher' | 'student',
  preferences: {
    theme: String,
    defaultPriority: String,
    dailyDigest: Boolean,
    summaryStyle: String,
  },
  avatarUrl: String,
  schoolName: String,
}
```

### Why

- `role` controls access and UI
- profile fields make the classroom experience more complete later

## 2. Classroom

Add a new `Classroom` model:

```js
{
  name: String,
  subject: String,
  section: String,
  teacher: ObjectId(User),
  students: [ObjectId(User)],
  inviteCode: String,
  archived: Boolean,
}
```

### Why

- one teacher can manage multiple classes
- one student can belong to multiple classes later if needed
- `inviteCode` makes joining easier without admin tooling

## 3. Task

The current `Task` model should be redesigned to support ownership and assignment:

```js
{
  title: String,
  description: String,
  priority: 'low' | 'medium' | 'high',
  category: String,
  dueDate: Date,
  aiSummary: String,

  taskType: 'personal' | 'assignment',
  createdBy: ObjectId(User),
  assignedTo: ObjectId(User),
  classroom: ObjectId(Classroom),

  status: 'pending' | 'in_progress' | 'submitted' | 'completed' | 'reviewed',
  submissionText: String,
  submittedAt: Date,
  reviewedAt: Date,
  feedback: String,

  isComplete: Boolean,
}
```

### Important Meaning

- `createdBy`
  The teacher or user who created the task
- `assignedTo`
  The student or user responsible for doing the task
- `taskType`
  Distinguishes a personal task from a classroom assignment
- `classroom`
  Links assignments to a teacher's class

### Task Rules

- For `personal` tasks:
  `createdBy === assignedTo`
- For `assignment` tasks:
  `createdBy` is teacher, `assignedTo` is student

## 4. Submission History

Optional but recommended for phase 2:

```js
{
  task: ObjectId(Task),
  student: ObjectId(User),
  text: String,
  attachmentUrl: String,
  submittedAt: Date,
  reviewedBy: ObjectId(User),
  feedback: String,
  score: Number,
}
```

### Why

This avoids overloading the `Task` model if you later want multiple submissions.

For MVP, storing submission fields directly in `Task` is enough.

## Authorization Design

## Access Rules

### Teacher Can

- create classrooms
- see only classrooms they own
- see students in their classrooms
- assign tasks only to students in their classrooms
- update feedback and review status

### Student Can

- see only tasks assigned to them
- update progress on their own assigned tasks
- submit work for review
- see only classrooms they belong to

### Neither Can

- access tasks from unrelated users or classrooms
- assign tasks across classrooms they do not belong to

## Middleware Design

Add role-aware middleware helpers:

```js
requireRole('teacher')
requireRole('student')
requireClassroomMembership()
requireTaskAccess()
```

### Example

- `protect`
  verifies JWT and loads user
- `requireRole('teacher')`
  ensures only teachers can create classes or assignments

## Backend Route Architecture

## Auth Routes

Keep existing auth routes and extend register:

```txt
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me
PUT /api/auth/preferences
```

### Register Payload

```json
{
  "name": "Aswin",
  "email": "user@example.com",
  "password": "secret123",
  "role": "teacher"
}
```

## Classroom Routes

Add a new route group:

```txt
POST   /api/classrooms
GET    /api/classrooms
GET    /api/classrooms/:id
POST   /api/classrooms/:id/join
POST   /api/classrooms/:id/students
DELETE /api/classrooms/:id/students/:studentId
```

### Purpose

- teacher creates class
- student joins by invite code
- teacher manages roster

## Assignment Routes

Extend task APIs or separate assignment-specific routes.

Recommended:

```txt
POST   /api/tasks
GET    /api/tasks
GET    /api/tasks/:id
PUT    /api/tasks/:id
DELETE /api/tasks/:id

POST   /api/tasks/:id/submit
POST   /api/tasks/:id/review
```

### Task Query Examples

Teacher:

```txt
GET /api/tasks?view=created
GET /api/tasks?classroom=abc123
GET /api/tasks?assignedTo=user123
```

Student:

```txt
GET /api/tasks?view=assigned
GET /api/tasks?status=pending
```

## AI Routes

Current AI routes can remain but should become role-aware:

```txt
POST /api/ai/summary/:taskId
POST /api/ai/daily-plan
POST /api/ai/feedback/:taskId
```

### AI Use Cases

- summarize assignment intent
- suggest daily study plan for student
- suggest teacher feedback wording

## Frontend Architecture

## Main App Shell

Keep one app shell, but render different navigation based on role.

### Teacher Nav

- Dashboard
- Classes
- Assignments
- Students
- Settings

### Student Nav

- Dashboard
- My Tasks
- Classes
- Submissions
- Settings

## Page Design

## Teacher Pages

### Teacher Dashboard

Show:

- total classes
- students across classes
- assignments due soon
- pending submissions to review

### Classroom Page

Show:

- class details
- student list
- invite code
- create assignment button

### Assignment Board

Show:

- assignments by class
- filter by status
- filter by student
- review queue

## Student Pages

### Student Dashboard

Show:

- assignments due soon
- overdue work
- recently reviewed submissions
- AI study plan

### My Tasks

Show:

- assigned tasks
- personal tasks
- status filters
- submission action

### Submission View

Show:

- task instructions
- due date
- submission textbox
- teacher feedback

## State Design

Move toward these frontend state groups:

- `authState`
  current user, token, role
- `classroomState`
  classes, current class, student roster
- `taskState`
  assignments, personal tasks, filters
- `uiState`
  loading, modals, toasts, errors

As the app grows, this is a good point to consider React Context or a state library, but for the next iteration plain React state is still manageable.

## Recommended MVP Scope

Build the teacher-student feature in phases instead of all at once.

## Phase 1

- add user roles
- add classroom model
- teachers create classrooms
- students join via invite code
- teacher assigns tasks to one student
- student sees assigned tasks

## Phase 2

- student submission flow
- teacher review flow
- teacher dashboard metrics
- student dashboard metrics

## Phase 3

- bulk assignments to whole class
- AI feedback generation
- attachments and grading

## Migration Plan From Current App

## Step 1

Update `User` model:

- add `role`

## Step 2

Update `Task` model:

- replace `owner` with `createdBy`
- add `assignedTo`
- add `taskType`
- add `classroom`
- add `status`
- add submission and feedback fields

For personal tasks, set:

- `createdBy = current user`
- `assignedTo = current user`
- `taskType = 'personal'`

This keeps old behavior working.

## Step 3

Add `Classroom` model and routes

## Step 4

Split frontend dashboards by role

## Step 5

Add teacher assignment form and student submission flow

## Recommended Route Ownership

### Backend Files To Add

```txt
Server/models/Classroom.js
Server/controller/classroomController.js
Server/routes/classroom.routes.js
Server/middleware/role.middleware.js
```

### Backend Files To Update

```txt
Server/models/User.js
Server/models/Task.js
Server/controller/taskController.js
Server/routes/task.routes.js
Server/controller/authController.js
```

### Frontend Files To Add

```txt
Client/src/pages/ClassroomsPage.jsx
Client/src/pages/StudentsPage.jsx
Client/src/pages/SubmissionsPage.jsx
Client/src/api/classroomApi.js
Client/src/components/AssignTaskForm.jsx
Client/src/components/ClassroomCard.jsx
Client/src/components/SubmissionForm.jsx
```

### Frontend Files To Update

```txt
Client/src/App.jsx
Client/src/pages/Dashboard.jsx
Client/src/pages/TasksPage.jsx
Client/src/api/taskApi.js
Client/src/api/authApi.js
```

## Recommended First Build

The best implementation starting point is:

1. add `role` to users
2. add `Classroom`
3. redesign task ownership for `createdBy` and `assignedTo`
4. create teacher assignment flow
5. create student assigned-task view

This gives a working education version early without overbuilding.

## Suggested Example User Stories

### Teacher

"I want to create a class called 10A Science and assign homework to three students."

### Student

"I want to log in, see my assigned work, submit my answer, and track teacher feedback."

## Final Recommendation

Do not treat this as a small feature patch.
Treat it as a product mode expansion.

The current architecture can support it, but the change should be implemented through:

- role-based auth
- classroom ownership
- assignment-based task design
- teacher/student specific dashboards

This document is the blueprint for implementation.
