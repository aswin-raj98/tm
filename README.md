# Smart Task Manager

Smart Task Manager is a classroom and personal productivity platform built with React, Vite, Express, and MongoDB.

It includes:

- teacher and student accounts
- classroom creation and invite-code join flow
- personal tasks and teacher-assigned work
- bulk assignment to a classroom
- student submission text and file uploads
- teacher review, grading, and completion flow
- classroom announcements and notifications
- dashboard analytics and classroom insights
- AI-generated task summaries and daily plans

## Project Structure

```text
TM/
├── Client/   # React + Vite frontend
├── Server/   # Express + MongoDB backend
└── TEACHER_STUDENT_ARCHITECTURE.md
```

## Local Setup

### Install dependencies

```bash
cd /home/Aswin/Projects/TM/Client
npm install

cd /home/Aswin/Projects/TM/Server
npm install
```

### Configure environment variables

Create `.env` files from:

- [`/home/Aswin/Projects/TM/Client/.env.example`](/home/Aswin/Projects/TM/Client/.env.example)
- [`/home/Aswin/Projects/TM/Server/.env.example`](/home/Aswin/Projects/TM/Server/.env.example)

### Start locally

Backend:

```bash
cd /home/Aswin/Projects/TM/Server
npm run dev
```

Frontend:

```bash
cd /home/Aswin/Projects/TM/Client
npm run dev
```

### Verify

- frontend: [http://localhost:5173](http://localhost:5173)
- backend: [http://localhost:5000/api/health](http://localhost:5000/api/health)

## Deployment

Recommended stack:

- frontend: Vercel
- backend: Render
- database: MongoDB Atlas

### Backend environment

```env
PORT=10000
MONGO_URI=your-atlas-uri
JWT_SECRET=your-long-random-secret
CLIENT_URLS=http://localhost:5173,https://your-frontend.vercel.app
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

### Frontend environment

```env
VITE_API_URL=https://your-backend.onrender.com/api
```

## Important Notes

- student file uploads are stored in `Server/uploads/`
- welcome email delivery is currently a stub logger, not a real provider
- AI features still work in fallback mode if `OPENAI_API_KEY` is not set

## Helpful Files

- architecture: [`/home/Aswin/Projects/TM/TEACHER_STUDENT_ARCHITECTURE.md`](/home/Aswin/Projects/TM/TEACHER_STUDENT_ARCHITECTURE.md)
- app shell: [`/home/Aswin/Projects/TM/Client/src/App.jsx`](/home/Aswin/Projects/TM/Client/src/App.jsx)
- classrooms UI: [`/home/Aswin/Projects/TM/Client/src/pages/ClassroomsPage.jsx`](/home/Aswin/Projects/TM/Client/src/pages/ClassroomsPage.jsx)
- task controller: [`/home/Aswin/Projects/TM/Server/controller/taskController.js`](/home/Aswin/Projects/TM/Server/controller/taskController.js)
- classroom controller: [`/home/Aswin/Projects/TM/Server/controller/classroomController.js`](/home/Aswin/Projects/TM/Server/controller/classroomController.js)
