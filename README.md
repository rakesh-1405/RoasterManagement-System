# RosterFlow — Smart Roster Management System

A MERN application for monthly workforce planning across multiple D2C brands, processes and operational pods. It is designed as an assessment-ready MVP with sample data, deterministic roster generation, coverage validation and manager review.

## Demo login
- Email: `admin@roster.demo`
- Password: `Roster@123`

## Requirements
- Node.js 20+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm

## Run locally
1. Extract the ZIP and open the project folder in VS Code.
2. Create `backend/.env` by copying `backend/.env.example`.
3. Set `MONGODB_URI` to your local MongoDB URL or Atlas connection string. Keep `JWT_SECRET` private.
4. In the project root, run:
   ```bash
   npm install
   npm run install:all
   npm run seed
   npm run dev
   ```
5. Open `http://localhost:5173`.

The API runs on `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

## Included sample data
- 30 employees
- 3 operational pods and pod leads
- 20 fictional D2C brands
- 5 processes: CS, ACC, Retention, NDR and Operations
- Brand-process working calendars and minimum staffing
- Employee assignments, weekly offs and sample public holidays

The seed script clears and recreates the demo collections. Run it only when you want to reset the demo data.

## Features
- Operations manager demo login with JWT-protected API routes.
- Employee directory with add-employee flow.
- Brand and process rules view.
- Monthly roster generation as a new draft version.
- Employee-level monthly roster grid.
- Availability / leave / comp-off entry.
- Independent coverage validation at brand + process + date level.
- Critical coverage conflicts and publish blocking.
- Draft / published roster states.

## Scheduling model and assumptions
- The scheduler is deterministic and rule-based; no external AI service is required.
- A roster is generated as a draft. Publishing is blocked while critical coverage gaps exist.
- Brand-process rules determine required operating days and minimum staff. Employee weekly offs and approved availability records determine eligibility.
- An employee can receive multiple process assignments on one date up to `maxAssignmentsPerDay`.
- Fixed weekly offs are treated as mandatory. Preferred weekly offs are stored separately for future optimization; this MVP does not override fixed weekly offs.
- Public holidays are globally applied in the demo seed. `BrandProcess.holidaysOff` controls whether a process is closed on an applicable holiday.
- The sample roster algorithm prioritizes low monthly assignment counts when choosing among eligible resources.
- The MVP keeps roster versions rather than overwriting an earlier generated version.

## Architecture
- `frontend/`: React + Vite dashboard.
- `backend/src/models/`: Mongoose collections and indexes.
- `backend/src/routes/`: REST API endpoints.
- `backend/src/services/scheduler.js`: roster generation and independent validator.
- `backend/src/seed/seed.js`: realistic demo data generator.

## Main API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Demo manager login |
| GET | `/api/dashboard` | Dashboard metrics |
| GET/POST | `/api/employees` | List / add employees |
| GET | `/api/brands` | List brands |
| GET | `/api/rules` | Brand-process operating rules |
| GET/POST | `/api/assignments` | Resource allocations |
| GET/POST | `/api/availability` | Employee availability |
| POST | `/api/rosters/generate` | Generate monthly draft |
| GET | `/api/rosters/:id` | Get roster, entries and conflicts |
| POST | `/api/rosters/:id/validate` | Revalidate coverage |
| PATCH | `/api/rosters/:id/entries/:entryId` | Edit an entry |
| POST | `/api/rosters/:id/publish` | Publish if no critical gaps |
| GET | `/api/conflicts` | List conflicts |

## Important implementation note
This is a runnable assessment MVP, not a fully audited enterprise workforce optimizer. The scheduling engine enforces coverage, fixed weekly offs, approved unavailability and per-day assignment capacity. For production, extend it with shift-overlap checks, preference scoring, leave approval roles, pod-lead permissions, holiday calendars per brand, audit history, transaction-safe roster publishing and automated tests.

## Deployment
- MongoDB: MongoDB Atlas.
- Backend: Render / Railway / Fly.io. Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT`.
- Frontend: Vercel / Netlify. Set `VITE_API_URL` to the deployed backend API base URL, e.g. `https://your-api.example.com/api`.
- Never commit `.env` or production credentials.
