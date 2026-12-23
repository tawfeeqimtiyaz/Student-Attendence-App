# PresenceHub — Student Attendance & Academics

A web-based attendance, academics and learning platform for educational institutions. Administrators manage people and courses, faculty take attendance, record marks/grades/results, publish course modules, textbooks and study materials, and set and review assignments; students view their records, study their courses, submit assignments, and ask a course-aware **study assistant** (a RAG chatbot) — all through one role-aware interface.

Built as a TypeScript monorepo — a React single-page app, an Express REST API and a shared package of types and validation schemas backed by PostgreSQL (Prisma) — plus a Python **RAG service** (FastAPI, LangGraph, LangChain) that uses NVIDIA embeddings, Chroma + FAISS vector stores and Groq LLMs.

> The application lives in the [`PresenceHub-attendance/`](PresenceHub-attendance/) directory. Unless noted otherwise, **run all commands from inside that folder.**

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Repository layout](#repository-layout)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [npm scripts](#npm-scripts)
- [Study assistant (RAG) setup](#study-assistant-rag-setup)
- [How it works (workflows)](#how-it-works-workflows)
- [API reference](#api-reference)
- [Data model](#data-model)
- [Environment variables](#environment-variables)
- [Design system](#design-system)
- [Building & deployment](#building--deployment)
- [Security notes & known limitations](#security-notes--known-limitations)
- [Troubleshooting](#troubleshooting)

---

## Features

The app has three roles, each with its own portal and navigation. The sidebar, dashboard, and routes are driven by the signed-in user's role; links to pages a role can't access are never shown, and the routes are also guarded on the server.

### Administrator
- **Dashboard** — totals for students, faculty, courses, sections; a 7-day attendance rate; outstanding fees; newest accounts.
- **Users** — create students, faculty, and admins; search and filter by role; activate/deactivate accounts (a deactivated user can't sign in).
- **Departments** — create departments; see student/faculty/course counts.
- **Courses** — course catalogue with search and department/semester filters.
- **Enrollments** — pick a section, then bulk-enroll a whole department or remove individual students.
- **Settings** — theme preference, live API/system status, and the study assistant's knowledge base (service status, models, indexed materials, **Reindex all**).
- **Course pages** — open any course from **Courses** to manage its modules, textbooks and materials.

### Faculty
- **Dashboard** — assigned sections, student/exam counts, quick actions.
- **Attendance** — mark a section's attendance for a date (Present / Absent / Late / Excused, with remarks), review and correct earlier days, and view history by date or by student. The sheet loads what's already saved, warns before discarding unsaved edits, and re-reads server state after saving.
- **Marks** — create exams and record scores against them.
- **Grades** — assign final letter grades (grade points come from the grading scale).
- **Results** — record semester SGPA, CGPA, and credits.
- **Discipline** — file disciplinary records for students in your sections.
- **Fines** — assign fines (they appear in the student's fee details).
- **Courses & materials** — every course in their department, with its **syllabus** (5 modules per course: topics, contact hours, description), **textbooks** and reference books, and **study materials** (notes, slides, lab manuals, question banks, textbook chapters, videos, reference links). Faculty who teach a course can add, edit, publish/unpublish and delete modules, textbooks and materials — written in Markdown or uploaded as PDF / Word / PowerPoint / text / source files (max 10 MB) — and choose whether each material is visible to all sections or only one. Published materials are indexed into the study assistant's knowledge base automatically.
- **Assignments** — create an assignment for a section (optionally tied to a module), with a task, rubric, maximum marks, due date and a late-submission policy; save as draft or publish (students are notified). Review the full roster's submissions, optionally run an **AI review** that checks the work against the course materials and suggests marks, strengths, improvements, concept coverage and integrity flags — then **approve** (marks are recorded), **ask for a resubmission**, or **reject**, with feedback. Approved marks appear in Marks, Grades and the student's Marks page like any other exam.
- **Study assistant** — the same course chatbot students use, for checking what it answers.

### Student
- **Dashboard** — overall attendance, per-course attendance, latest SGPA, outstanding dues, recent marks, and announcements.
- **Attendance** — per-course summaries and a filterable, sortable record of every class.
- **Marks** — every exam score, filterable by course.
- **Results** — semester SGPA/CGPA with a GPA-over-time chart.
- **Fees** — fees and fines, amounts paid, and remaining balance.
- **Discipline** — records filed about them and whether they're resolved.
- **Profile** — account and academic details.
- **Notifications** — unread announcements and alerts.
- **Courses** — the syllabus, textbooks and study materials of every course they are enrolled in; read notes in the app or download files.
- **Assignments** — to do / awaiting review / graded; submit a written answer, a file, or both before the due date; edit until it is reviewed; resubmit when asked; see marks and faculty feedback.
- **Study assistant** — ask questions about a course (or one module of it). Answers are grounded in the course's published materials and cite their sources; conversations are saved per course.

### Cross-cutting
- Email / employee-ID / roll-number sign-in, JWT auth with silent token refresh, and password reset.
- Light / dark / system theme, responsive layout (mobile drawer navigation), and accessible components (keyboard navigation, focus management, ARIA, status conveyed by text + icon, not colour alone).
- Consistent loading, empty, error, and success states; confirmation dialogs for destructive or sensitive actions; URL-preserved filters and selections.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| **Client** | React 19, TypeScript, Vite 6, Tailwind CSS 4, React Router 7, Zustand (auth state), React Hook Form, Recharts, Axios, lucide-react, react-hot-toast, react-markdown |
| **Server** | Node.js, Express 4, TypeScript, Prisma 6, JWT (`jsonwebtoken`), bcryptjs, Zod, Helmet, CORS, cookie-parser, express-rate-limit, multer (uploads) |
| **Shared** | Zod schemas, enums, and TypeScript types consumed by both client and server |
| **Database** | PostgreSQL (via Prisma ORM); uploaded files are stored in the database |
| **RAG service** | Python 3.11+, FastAPI, LangGraph, LangChain, NVIDIA NIM embeddings (`nvidia/nemotron-3.5-embed-1b`), Chroma (persistent) + FAISS (in-memory MMR), Groq (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`) |
| **Tooling** | npm workspaces, `tsx` (dev/watch), `concurrently` |

---

## Repository layout

```
Student-Attendence-App/                 ← git root
└── PresenceHub-attendance/             ← the application (run commands here)
    ├── package.json                     ← workspace root; dev/build/db scripts
    ├── client/                          ← React SPA (@college-erp/client)
    │   ├── src/
    │   │   ├── api/                      ← Axios instance + typed API clients
    │   │   ├── components/
    │   │   │   ├── ui/                   ← design-system primitives (Button, Dialog, Table, …)
    │   │   │   ├── layout/               ← Sidebar, Topbar, DashboardLayout
    │   │   │   ├── faculty/ · student/   ← role-specific building blocks
    │   │   │   └── shared/               ← ProtectedRoute, RoleGate
    │   │   ├── pages/                    ← admin/ · faculty/ · student/ · learning/ · auth/ · shared/
    │   │   ├── hooks/                    ← useApiQuery, usePagination, useSort, …
    │   │   ├── contexts/                 ← UIContext (sidebar + theme)
    │   │   ├── constants/                ← routes, navigation, status vocabularies
    │   │   ├── utils/                    ← formatting, errors, theme, attendance math
    │   │   ├── types/                    ← API response shapes
    │   │   └── index.css                 ← design tokens (light/dark)
    │   └── vite.config.ts                ← dev server + /api proxy to :5000
    ├── server/                          ← Express API (@college-erp/server)
    │   ├── src/
    │   │   ├── app.ts · index.ts         ← app wiring + entry point
    │   │   ├── config/                   ← env (Zod-validated) + Prisma client
    │   │   ├── middleware/               ← auth, role, validate, error, rate-limit
    │   │   ├── modules/                  ← auth · admin · faculty · student · courses · assignments · assistant
    │   │   ├── services/                 ← files, course access, RAG client, knowledge-base sync
    │   │   ├── prisma/                   ← seed.ts, seed-learning.ts, curriculum/ (syllabus content)
    │   │   ├── scripts/                  ← index-knowledge-base.ts
    │   │   └── utils/                    ← JWT, hashing, AppError
    │   ├── prisma/schema.prisma          ← database schema
    │   └── .env.example
    ├── rag-service/                     ← Python RAG service (FastAPI + LangGraph)
    │   ├── app/                          ← config, ingest, vectorstore, graphs/ (chat, review), main.py
    │   ├── tests/                        ← pytest suite (offline fakes, no API keys needed)
    │   └── .env.example
    └── shared/                          ← @college-erp/shared (types, enums, Zod schemas)
```

> A small legacy prototype exists at the git-root level (`src/`, `server.ts`). It predates the current app, is **not** wired to any script, and can be ignored.

---

## Prerequisites

- **Node.js ≥ 18** and npm
- A **PostgreSQL** database (local install, Docker, or a hosted provider such as Supabase/Neon)
- For the study assistant: **Python ≥ 3.11**, an **NVIDIA API key** ([build.nvidia.com](https://build.nvidia.com), starts with `nvapi-`) and a **Groq API key** ([console.groq.com/keys](https://console.groq.com/keys))

---

## Getting started

```bash
# 1. Enter the app directory
cd PresenceHub-attendance

# 2. Install all workspace dependencies
npm install

# 3. Configure the server environment
cp server/.env.example server/.env
#   then edit server/.env — set DATABASE_URL and the two JWT secrets (16+ chars each)

# 4. Create the database schema and generate the Prisma client
npm run db:push        # pushes schema.prisma to your database
npm run db:generate    # (also runs automatically on install)

# 5. Seed demo data (5 departments, 10 faculty, 50 students, courses, attendance, …,
#    plus the syllabus, textbooks, study materials and one assignment per section)
npm run db:seed
#    Already seeded before the learning features existed? Add only the learning content:
#    npm run db:seed:learning

# 6. Run both the API and the client
npm run dev
```

- Client: **http://localhost:5173**
- API: **http://localhost:5000** (health check at `/api/health`)

The client proxies `/api/*` to the API, so there is no CORS setup needed in development.

Everything except the study assistant and the AI review works without the RAG service. To enable those, follow [Study assistant (RAG) setup](#study-assistant-rag-setup).

---

## Demo accounts

After seeding, every account uses the password **`college123`**.

| Role | Example login |
|------|---------------|
| Admin | `admin@college.edu` |
| Faculty | `rajesh.sharma@college.edu` (employee ID `FAC001`) |
| Student | `aarav.sharma@student.college.edu` (roll number `CSE2024001`) |

You can sign in with an **email, employee ID, or roll number**. The login page also has one-click buttons that fill a demo account for each role. The full credential list is printed by `npm run db:seed`.

---

## npm scripts

Run from `PresenceHub-attendance/`:

| Script | Description |
|--------|-------------|
| `npm run dev` | Run the API and client together (via `concurrently`) |
| `npm run dev:server` | Run only the API (`tsx watch`) |
| `npm run dev:client` | Run only the client (Vite) |
| `npm run build` | Build the server (`tsc`) and the client (`vite build`) |
| `npm run start` | Start the compiled server (`node dist/index.js`) |
| `npm run lint` | Type-check every workspace (`tsc --noEmit`) |
| `npm run db:push` | Push the Prisma schema to the database |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` | Create/apply a Prisma migration (dev) |
| `npm run db:seed` | Seed demo data (includes the learning content) |
| `npm run db:seed:learning` | Seed only the syllabus, textbooks, materials and assignments (skips courses that already have modules) |
| `npm run dev:rag` | Run the RAG service on port 8001 with `rag-service/.venv` (set `RAG_PORT` to change the port) |
| `npm run rag:index` | Index every published study material into the knowledge base; `npm run rag:index -- CS101 EC201` limits it to those courses |
| `npm run db:studio` | Open Prisma Studio (database browser) |

> The RAG service has a pytest suite (`cd rag-service && python -m pytest`); for the TypeScript workspaces `npm run lint` is the type-level check. On Windows, stop the API dev server before `npm run build` — a running server keeps a Prisma engine file open and `prisma generate` fails with `EPERM`.

---

## Study assistant (RAG) setup

```bash
cd PresenceHub-attendance/rag-service

# 1. Create a virtual environment and install dependencies
python -m venv .venv
.venv\Scripts\activate          # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt

# 2. Add your API keys
cp .env.example .env
#   set NVIDIA_API_KEY and GROQ_API_KEY
#   optionally set RAG_SERVICE_TOKEN here AND in server/.env (same value)

# 3. Start the service (uses rag-service/.venv automatically)
cd ..
npm run dev:rag                  # http://localhost:8001/health

# 4. Index the seeded study materials (once; new uploads are indexed automatically)
npm run rag:index
```

Admins can check the service and reindex from **Settings → Study assistant knowledge base**. See [`rag-service/README.md`](PresenceHub-attendance/rag-service/README.md) for the architecture.

### Curriculum content

The seed covers 15 courses (three per department): **CSE** CS101 Programming Fundamentals, CS201 Data Structures & Algorithms, CS301 Database Management Systems · **ECE** EC101 Basic Electronics, EC201 Digital Logic Design, EC301 Signal Processing · **ME** ME101 Engineering Mechanics, ME201 Thermodynamics, ME301 Machine Design · **CE** CE101 Engineering Drawing, CE201 Structural Analysis, CE301 Geotechnical Engineering · **IT** IT101 Intro to Computing, IT201 Web Technologies, IT301 Cloud Computing.

Each course has five modules following the syllabus of typical Indian university B.Tech programmes and the matching NPTEL courses, with standard textbooks and references, Markdown notes for every module, a question bank, reference links (NPTEL / MDN), and one published assignment per section with two sample submissions so the review workflow can be tried at once. The content lives in [`server/src/prisma/curriculum/`](PresenceHub-attendance/server/src/prisma/curriculum/).

---

## How it works (workflows)

### Authentication & sessions
1. The user signs in with an identifier (email / employee ID / roll number) + password. The server verifies the account is active, checks the bcrypt hash, and issues:
   - an **access token** (JWT, ~15 min) returned in the response body and held in memory (Zustand), and
   - a **refresh token** (JWT, ~7 days) set as an **httpOnly cookie**.
2. The Axios client attaches the access token to each request. On a `401`, it calls `/auth/refresh` once (concurrent requests share a single refresh), stores the new access token, and retries. If refresh fails, the session ends and the user is returned to the sign-in page with a notice.
3. On app start, the SPA attempts a silent refresh to restore the session.
4. Every API route under `/admin`, `/faculty`, and `/students` requires a valid access token **and** the matching role (`authMiddleware` + `requireRole`).

### Attendance (the core workflow)
1. Faculty select a **section** and **date** (both stored in the URL).
2. The sheet loads any attendance **already persisted** for that date. If that load fails, editing is blocked — so the UI never shows an empty sheet that could overwrite real data.
3. Faculty mark each student (defaulting to Present), optionally add remarks, and use "All present / All absent" shortcuts.
4. Unsaved edits are counted; navigating away, switching section/date, or closing the tab prompts for confirmation.
5. On save, records are **upserted** per student (`[studentId, sectionId, date]` is unique), then the sheet re-reads server state so it reflects exactly what was stored.
6. **History** aggregates saved records by date or by student. "Attended" counts Present + Late, consistent with the admin dashboard's rate.

### Study assistant (RAG chat)
1. A student (or faculty member) picks a course and, optionally, one module, and asks a question.
2. The API checks the user can see that course, then sends the question, the last 8 messages and the course/module filter to the RAG service.
3. A **LangGraph** workflow runs: *analyze* (classify the question and rewrite it into a standalone search query) → *retrieve* (one query embedding; Chroma similarity search and a FAISS MMR search over the course's chunks, merged with reciprocal-rank fusion) → *grade* (an LLM keeps only relevant chunks) → *generate* (answer from those chunks only, citing `[1]`, `[2]`, …). If nothing relevant is found in the selected module, it broadens once to the whole course; if still nothing, it says so instead of guessing. Greetings and off-topic questions take short paths.
4. The answer, its sources and whether it was grounded are stored in the conversation (PostgreSQL); the RAG service itself keeps no chat state.

### Assignments
1. Faculty create an assignment for a section. It gets a linked **exam of type `ASSIGNMENT`**, so its marks use the existing marks, grades and results flow. Publishing notifies the section's students.
2. Students submit text and/or a file before the due date (or late, if allowed). They can edit until it is reviewed.
3. Faculty open the roster. **AI review** (optional) runs a second LangGraph workflow: *check* (is there real content?) → *plan* (list the concepts the task requires) → *retrieve* (course materials for those concepts) → *evaluate* (marks, verdict, strengths, improvements, concept coverage, integrity flags) → *finalize* (clamp marks to the allowed range). It only suggests; faculty decide.
4. **Approve** records the marks on the linked exam; **Reject** records the marks given (0 if blank); **Resubmit** clears any marks and reopens the submission; the attempt counter goes up when the student submits again. The student is notified each time.

### Study materials and indexing
Saving a published material with text or a file sends it to the RAG service, which extracts text (PDF, DOCX, PPTX, text/code), splits it into ~1,000-character chunks with a header naming the course and module, embeds them with NVIDIA and stores them in Chroma. Each material shows its index status (**Indexed / Not indexed / Failed**) to faculty. Unpublishing or deleting a material removes its chunks. If the RAG service is down when a material is saved, the material is still saved and can be reindexed later.

### Request flow (general)
`React page → typed API client (Axios) → /api/v1/... → route (auth + role + Zod validation) → controller → service (Prisma) → PostgreSQL`, with the response unwrapped from a standard `{ success, data, message }` envelope. Each page owns its own loading/error state (`useApiQuery`) and offers a retry.

---

## API reference

Base URL: **`/api/v1`**. All responses use the envelope `{ success: boolean, data?: T, message?: string, errors?: Record<string,string[]> }`. All routes except the public auth endpoints require `Authorization: Bearer <accessToken>`; the role in brackets is enforced.

### Auth — `/auth`
| Method | Path | Notes |
|--------|------|-------|
| POST | `/login` | `{ email, password }` (email may be an ID or roll number) → access token + user; sets refresh cookie |
| POST | `/refresh` | Exchanges the refresh cookie for a new access token |
| POST | `/logout` | Clears the refresh cookie |
| POST | `/reset-password` | `{ identifier, newPassword }` |
| GET | `/me` | Current user profile *(auth)* |
| POST | `/register` | Create a user *(admin)* |

### Admin — `/admin` *(admin)*
| Method | Path |
|--------|------|
| GET | `/dashboard` |
| GET / POST | `/users` · PATCH `/users/:userId/toggle-status` |
| GET / POST | `/departments` |
| GET / POST | `/courses` |
| GET / POST | `/sections` · POST `/sections/enroll` |
| GET | `/enrollments` · POST `/enrollments/bulk` · DELETE `/enrollments/:studentId/:sectionId` |

### Faculty — `/faculty` *(faculty)*
| Method | Path |
|--------|------|
| GET | `/dashboard` |
| GET | `/sections` · `/sections/:sectionId/students` · `/sections/:sectionId/exams` |
| POST | `/exams` |
| POST | `/attendance` · GET `/attendance/:sectionId` |
| POST | `/marks` |
| POST | `/grades` · GET `/grades/:sectionId` |
| POST | `/results` |
| POST | `/discipline` · GET `/discipline` |
| POST | `/fines` · GET `/fines` |

### Student — `/students` *(student)*
| Method | Path |
|--------|------|
| GET | `/dashboard` · `/attendance` · `/marks` · `/fees` · `/results` · `/discipline` |

### Courses & materials — `/courses` *(signed in; access depends on role)*
Admins see every course; faculty see their department's courses and **manage** the ones they teach; students see the courses they are enrolled in (and only materials for all sections or their own).

| Method | Path | Notes |
|--------|------|-------|
| GET | `/` | Courses visible to the user, with counts and `canManage` |
| GET | `/:courseId` | Modules, textbooks, materials, `canManage`, `manageableSectionIds` |
| POST | `/:courseId/modules` · PATCH / DELETE `/modules/:moduleId` | Syllabus modules *(manage)* |
| POST | `/:courseId/textbooks` · PATCH / DELETE `/textbooks/:textbookId` | Textbooks and references *(manage)* |
| POST | `/:courseId/materials` · PATCH / DELETE `/materials/:materialId` | `multipart/form-data`, optional `file` *(manage)* |
| GET | `/materials/:materialId/file` | Download an attached file |
| POST | `/:courseId/reindex` | Re-index one course's materials *(manage)* |
| GET | `/knowledge-base/status` | RAG service health and index counts *(faculty, admin)* |
| POST | `/knowledge-base/reindex` | Re-index everything *(admin)* |

### Assignments — `/assignments`
| Method | Path | Notes |
|--------|------|-------|
| GET | `/` · POST `/` | List / create *(faculty)* |
| PATCH / DELETE | `/:id` | Edit, publish, close, reopen / delete *(faculty)* |
| GET | `/:id/submissions` | Section roster with each student's submission *(faculty)* |
| POST | `/submissions/:sid/ai-review` | Run the RAG review and store the suggestion *(faculty)* |
| PATCH | `/submissions/:sid/review` | `{ status: APPROVED \| RESUBMIT \| REJECTED, marksAwarded?, feedback? }` *(faculty)* |
| GET | `/mine` | The student's assignments with their submission and `canSubmit` *(student)* |
| POST | `/:id/submit` | `multipart/form-data`: `content` and/or `file` *(student)* |
| GET | `/submissions/:sid/file` | Download a submission file *(the student or their faculty)* |

### Internal — `/internal` *(RAG service only, `X-Service-Token`)*
| Method | Path | Notes |
|--------|------|-------|
| POST | `/knowledge-base/sync` | `{ cursor?, limit? }` → re-sends one batch of study materials to the RAG service; used to rebuild its index after a restart |

### Study assistant — `/assistant` *(student, faculty)*
| Method | Path | Notes |
|--------|------|-------|
| GET | `/status` | Whether the RAG service is available |
| POST | `/chat` | `{ courseId, moduleId?, threadId?, message }` → answer with sources; 20 requests/min per user |
| GET | `/threads?courseId=` · `/threads/:id` · DELETE `/threads/:id` | Saved conversations |

### Health
| Method | Path |
|--------|------|
| GET | `/api/health` |

Request bodies are validated with Zod schemas from `@college-erp/shared`; validation failures return `400` with field-level `errors`.

---

## Data model

Prisma models (see [`server/prisma/schema.prisma`](PresenceHub-attendance/server/prisma/schema.prisma)):

- **User** — identity + role (`ADMIN` / `FACULTY` / `STUDENT`); has one `Student` or `Faculty` profile.
- **Department** → has many Students, Faculty, Courses.
- **Student** / **Faculty** — role profiles (roll number / employee ID, department, etc.).
- **Course** → **Section** (a course offering taught by one faculty member in a term).
- **Enrollment** — joins a Student to a Section.
- **Attendance** — one record per student/section/date (`PRESENT` / `ABSENT` / `LATE` / `EXCUSED`).
- **Exam** → **Mark** — scores per student per exam.
- **Grade** — final letter grade per student per section.
- **Result** — semester SGPA/CGPA and credits.
- **Fee** → **FeePayment** — fees and fines (type `FINE`) with status and payments.
- **DisciplineRecord** — incidents filed against a student.
- **Notification** — per-user announcements.
- **CourseModule** — a syllabus unit of a course (number, title, topics, hours).
- **Textbook** — a textbook or reference book for a course.
- **StudyMaterial** — notes, slides, links, files … for a course, optionally a module and a section; carries its knowledge-base index status.
- **StoredFile** — uploaded file bytes (materials and submissions).
- **Assignment** — set for a section, optionally a module; linked one-to-one to an `ASSIGNMENT` **Exam**.
- **AssignmentSubmission** — one per student per assignment: text/file, status (`SUBMITTED` / `APPROVED` / `REJECTED` / `RESUBMIT`), attempt, marks, feedback, stored AI review.
- **ChatThread** → **ChatMessage** — study-assistant conversations, with the sources of each answer.

---

## Environment variables

Set in `PresenceHub-attendance/server/.env` (copy from `server/.env.example`). Validated on startup — the server exits if any required value is missing or malformed.

| Variable | Required | Default | Description |
|----------|:---:|---------|-------------|
| `DATABASE_URL` | ✅ | — | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | ✅ | — | Access-token secret (≥ 16 chars) |
| `JWT_REFRESH_SECRET` | ✅ | — | Refresh-token secret (≥ 16 chars) |
| `JWT_ACCESS_EXPIRY` | | `15m` | Access-token lifetime |
| `JWT_REFRESH_EXPIRY` | | `7d` | Refresh-token lifetime |
| `PORT` | | `5000` | API port |
| `NODE_ENV` | | `development` | `development` \| `production` \| `test` |
| `CLIENT_URL` | | `http://localhost:5173` | Allowed CORS origin |
| `RAG_SERVICE_URL` | | `http://localhost:8001` | Base URL of the RAG service |
| `RAG_SERVICE_TOKEN` | | — | Shared secret sent as `X-Service-Token`; must match the RAG service's value |
| `RAG_TIMEOUT_MS` | | `90000` | Timeout for RAG calls |

The RAG service reads `rag-service/.env` (copy from `rag-service/.env.example`):

| Variable | Default | Description |
|----------|---------|-------------|
| `NVIDIA_API_KEY` | — | NVIDIA NIM key for embeddings (required for indexing and search) |
| `NVIDIA_EMBED_MODEL` | `nvidia/nemotron-3.5-embed-1b` | Embedding model |
| `GROQ_API_KEY` | — | Groq key for the LLMs (required for chat and review) |
| `GROQ_MODEL` / `GROQ_FAST_MODEL` | `openai/gpt-oss-120b` / `openai/gpt-oss-20b` | Answer/review model and the fast routing/grading model |
| `DATA_DIR` | `data` | Where Chroma persists its data |
| `CHUNK_SIZE` / `CHUNK_OVERLAP` / `RETRIEVAL_K` | `1000` / `150` / `6` | Chunking and retrieval settings |
| `RAG_SERVICE_TOKEN` | — | Shared secret (same as the server's); required on a Hugging Face Space |
| `PRESENCEHUB_API_URL` | — | Public API URL; when set, an empty index is rebuilt from the API on startup |
| `MAX_UPLOAD_MB` | `10` | Largest file the service accepts |

The client needs no environment variables for local development (it proxies `/api` to the server).

---

## Design system

The UI is built on design tokens defined in [`client/src/index.css`](PresenceHub-attendance/client/src/index.css) — semantic colour, surface, text, radius, shadow, and spacing variables that switch between light and dark themes in one place. Components (`client/src/components/ui/`) reference these tokens rather than raw colours, so the whole app can be restyled consistently. Status colours ship with text + icon so meaning never depends on colour alone, and chart colours are a colour-blind-safe palette.

---

## Building & deployment

```bash
npm run build     # server → server/dist, client → client/dist
```

The project is set up for **Vercel**:
- The client is a static build; `client/vercel.json` rewrites `/api/v1/*` to the deployed backend and serves the SPA for all other routes.
- The server runs as a serverless function via `server/api/index.js` (which imports the built Express app); `server/vercel.json` routes requests to it.

The **RAG service is not part of the Vercel deployment** — Vercel cannot reach a service running on your computer. Host it on a free **Hugging Face Space** (Docker):

```powershell
cd PresenceHub-attendance\rag-service
.venv\Scripts\hf auth login                                   # once, with a write token
.venv\Scripts\python deploy_hf.py --api-url https://<your-api>.vercel.app
```

Then set, in the Vercel **API** project, `RAG_SERVICE_URL` (the Space URL the script prints) and `RAG_SERVICE_TOKEN` (the `SPACE_SERVICE_TOKEN` value the script saved in `rag-service/.env`), and redeploy. Free Spaces have no persistent disk, so the service rebuilds its index from the API whenever it starts empty (about 1–2 minutes). See [`rag-service/README.md`](PresenceHub-attendance/rag-service/README.md#deployment) for details and other hosts.

The live database also needs the learning tables and content: run `npm run db:push` and `npm run db:seed:learning` once with `DATABASE_URL` pointing at it.

Vercel functions accept request bodies up to about **4.5 MB**, so uploads there are effectively limited to that size, not 10 MB.

For a non-Vercel deployment: build both workspaces, serve `client/dist` as static files, run the server with `npm run start`, and set the server's environment variables (including `CLIENT_URL` for CORS and a production `DATABASE_URL`).

---

## Security notes & known limitations

- **Password reset is unauthenticated.** `POST /auth/reset-password` changes an account's password given only its email/employee-ID/roll-number and a new password — no verification step. **Add email-based verification (or restrict it) before any real-world use.**
- **No "create section" UI for admins.** The endpoint exists but needs an internal faculty ID that no current list endpoint returns; sections for the demo come from the seed.
- **Marks/results have no read-back endpoint,** so those faculty pages note that saving overwrites earlier entries for the same students.
- **Tests:** the RAG service has a pytest suite; the TypeScript workspaces rely on `npm run lint` (type-checking).
- **AI output is advisory.** The study assistant can still be wrong, and the AI review only suggests marks — faculty make every grading decision. Integrity flags are hints, not plagiarism detection.
- **Uploaded files live in PostgreSQL** (simple, works on serverless hosting); for large volumes, move them to object storage.
- **Scanned PDFs** (images without a text layer) cannot be indexed or reviewed — there is no OCR.
- The seed and fee amounts use **₹ (INR)**; currency is formatted accordingly throughout.

---

## Troubleshooting

| Symptom | Cause / fix |
|---------|-------------|
| Client shows **"Database is currently unavailable"** or Vite logs `http proxy error … ECONNREFUSED` for `/api/...` | The API isn't running (or crashed). Ensure `server/.env` exists with a valid `DATABASE_URL` and JWT secrets, that your database is up, then start the API (`npm run dev`). |
| API exits immediately on start | Missing/invalid env vars (it validates on boot) or an unreachable database. Check the server console for the reported field. |
| `npm run build` fails on Windows with `EPERM … query_engine-windows.dll.node` | The API dev server is running and holding the Prisma engine open. Stop it, then build. |
| Login fails for a seeded account | Confirm the database was seeded (`npm run db:seed`) and you're using the password `college123`. |
| Study assistant says it is **offline** | The RAG service isn't running or `RAG_SERVICE_URL` is wrong. Start it with `npm run dev:rag` and check `http://localhost:8001/health`. |
| Materials show **Failed** or answers say nothing was found | Check `NVIDIA_API_KEY` / `GROQ_API_KEY` in `rag-service/.env` (Settings → knowledge base shows "Key missing"), then run `npm run rag:index` or **Reindex all**. |
| RAG calls return **401** | `RAG_SERVICE_TOKEN` differs between `server/.env` and `rag-service/.env`. |
| Styling looks unstyled / tokens missing | Ensure Tailwind processed `index.css`; restart the Vite dev server after dependency changes. |
