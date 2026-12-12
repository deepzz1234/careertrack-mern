# CareerTrack — Smart Job Application Tracker

![Project Banner](https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&h=400&fit=crop)

**Date:** December 12, 2026

---

## Problem Statement

Job seekers often struggle to manage multiple applications across different companies, stages, and timelines. There is no unified place to manage application dates, statuses, interview schedules, and notes, leading to missed opportunities, duplicated efforts, and lost productivity. Existing solutions are either too simplistic (spreadsheets) or overengineered (full CRMs) for individual job seekers.

## Solution

CareerTrack is a **Smart Job Application Tracker** built on the MERN stack that provides a centralized, professional workspace for developers and job seekers to monitor every stage of their job search — from initial application through offer negotiation — with real-time statistics, intelligent filtering, and a polished user experience.

---

## Implemented Features

### Authentication

- Secure user registration and login with email/password
- JWT-based authentication with `HS256` algorithm
- Password hashing via bcrypt (12 salt rounds)
- Session restoration from `localStorage` on app reload
- Protected routes using custom middleware
- 401 token expiration handling (clear session → redirect to login)

### Dashboard

- Personalized greeting with user's first name and current date
- Real-time statistics cards (total + per-status counts, selection rate)
- Donut chart: application status distribution
- Bar chart: counts per status (rounded bars, integer-only Y axis)
- Recent applications (latest 5 entries with company initials avatar)
- Upcoming interviews (future dates, sorted ascending)
- Loading skeletons and empty states

### Applications Management

- Full CRUD for job applications
- Search by company name or job title
- Filter by application status (Applied, Assessment, Interview, Selected, Rejected, Withdrawn)
- Filter by job type (Full-time, Part-time, Internship, Contract, Other)
- Sort by application date (newest/oldest), company (A–Z), or status (A–Z)
- Color-coded status badges per application
- Company initials avatars
- Desktop table view and mobile card view
- Delete confirmation modal with success/error toasts
- Add Application page (dedicated `/jobs/add` route, not same-page reuse)

### Application Forms

- Company and position details
- Employment details (location, job type, salary)
- Application progress (date, status)
- Interview information (date)
- Additional notes (free text)
- Required field indicators and inline validation
- Two-column desktop layout / one-column mobile layout

### Authentication Pages

- Split-screen layout: branding panel + form card
- Show/hide password functionality
- Accessible labels and placeholders
- Responsive stacking on mobile devices
- Same validation/auth flow as original implementation

### Technical Enhancements

- **Dark mode** with theme toggle persisted in `localStorage` using CSS variables
- Premium SaaS-style UI inspired by Linear/Vercel/Notion
- Collapsible sidebar with icon rail when collapsed on desktop, slide-in drawer on mobile
- Active navigation indicators (pill/bar) with Lucide React icons
- User avatar with initials/profile block and logout button
- Responsive layouts with no horizontal overflow on mobile
- Reduced-motion respect and accessibility compliance (ARIA labels, focus states)

### Technical Requirements

- Inspect existing frontend files before modifying them
- Modify only the frontend directory
- Preserve all working authentication and CRUD functionality
- Do not modify backend code, database schemas or API endpoints
- Use existing dependencies wherever possible
- Prefer reusable React components and modular CSS
- Do not introduce unnecessary UI libraries
- Never expose backend secrets or authentication tokens
- Do not use mock data as a substitute for actual backend data
- Implement optional features using existing API data
- Avoid unnecessary tool calls and repeated inspections
- Do not start additional development servers

---

## Final Verification

Final verification is complete for the assessment submission:

- `npm run lint` and `npm run build` pass (see Known Limitations for the bundle-size warning)
- Routing configuration verified (Applications vs Add Application are distinct routes)
- Responsive layouts reviewed (sidebar collapse, mobile drawer, stacked auth pages, table/card views)
- Dark mode persistence in `localStorage` verified
- No hardcoded application data — all data is sourced from the API
- **Manual functional and responsive UI testing completed**
- **Automated API testing completed — 20 passed, 0 failed (details below)**

### Demo Account

A seeded demo account is available for assessors. It contains **50 fictional demo job applications** (no real personal data):

| Field | Value |
| :--- | :--- |
| **Email** | `demo@careertrack.example` |
| **Password** | `CareerTrack@Demo2026` |

### Automated API Testing

Automated API tests use the **native Node.js test runner** (`node:test`, no external test framework) and run against an **isolated local MongoDB database named `careertrack_test`** — never the production Atlas database.

| Item | Result |
| :--- | :--- |
| **Test command** | `npm test` (run from the `backend/` directory) |
| **Total tests** | 20 |
| **Passed** | 20 |
| **Failed** | 0 |
| **Skipped** | 0 |
| **Execution time** | 2.62 seconds |
| **Test database** | Local MongoDB `careertrack_test` (isolated, test-only) |

The 20 tests cover: health check; registration, duplicate-email, invalid-email and weak-password validation; successful and incorrect-credential login; missing and invalid token rejection; authenticated profile retrieval; job create/retrieve/update; missing-field and invalid-status validation; search and status filtering; **cross-user data isolation**; dashboard statistics; and delete (including confirming the deleted record returns 404 and dashboard totals update).

**Cross-user data isolation is verified**, including unauthorized operations: as User B, reading, updating, and deleting User A's application each return `404 Job application not found`, User B's list is empty, and User A cannot see User B's application either.

#### Test Lifecycle Debugging

Getting the suite to start and shut down cleanly took several fixes, all in the test harness / server entry point (`backend/tests/api.test.js`, startup guard in `backend/server.js`):

1. **Ephemeral port discovery** — The original test harness bound the server with `app.listen(0, …)`, which asks the OS to assign a random ephemeral port, but then attempted to access the API using the literal port `0` instead of discovering the actual assigned port. Requests against port `0` cannot reach the server, so the harness failed to connect. The fix keeps binding port `0` (letting the OS assign a free ephemeral port on every run) and builds the base URL from `server.address().port`, i.e. the actual assigned port.
2. **Server startup guard** — Importing `server.js` from the tests previously triggered its normal startup path. Startup (and the SIGTERM/SIGINT handlers) is now wrapped in `if (require.main === module) { … }`, so `require("../server")` only exports the Express `app` and the tests own the listening socket.
3. **Explicit server shutdown** — An `after()` lifecycle hook closes the HTTP server (`server.close(...)` plus `server.closeAllConnections()` for keep-alive sockets) so the test process can exit instead of hanging on an open listener. Shutdown was observed to complete successfully ("HTTP server closed successfully").
4. **Database cleanup and disconnection** — The same `after()` hook asserts the connection is still the `careertrack_test` database, deletes only the records created by that run (test users matched by their generated test emails and their job applications), and then disconnects Mongoose ("Test records cleaned successfully", "MongoDB disconnected successfully"). Test emails use a per-run random suffix, so cleanup never touches real/demo data.

### Manual Testing Performed

The following cases were manually tested in browser and Postman. This list reflects actual testing observed; it is distinct from Code0-reported lint/build success.

- Registration (successful)
- Login (successful)
- Invalid credentials
- Duplicate email
- Weak password
- Invalid email format
- Missing token (401)
- Invalid token (401)
- Authenticated profile retrieval (`GET /api/auth/me`)
- Application creation
- Application retrieval (list and single)
- Application updating
- Search by company/title
- Status filtering
- Dashboard statistics

> **Note:** Expired-token behaviour and rejection of passwords exceeding 72 bytes are implemented and were confirmed in code review; the automated suite above covers invalid/missing tokens. **Cross-user authorization is now independently verified** by automated test 18 (unauthorized read, update, and delete each return 404, and neither user's records appear in the other's list).

---

## Screenshot Section

_(Screenshots would capture the premium SaaS UI, dashboard with charts, dark mode, and the applications table. These are placeholder descriptions.)_

| Feature | Description |
| :--- | :--- |
| **Dashboard** | Overview with stats cards, donut + bar charts, recent applications, upcoming interviews |
| **Applications** | Table view with search, filters, sortable columns, status badges, avatar initials, icon actions |
| **Add Application** | Sectioned form with validation, two-column layout on desktop, loading state, success toast |
| **Dark Mode** | Light and dark themes toggled via persistent `localStorage` preference |
| **Auth** | Split-screen login/register with show/hide password and branding |

---

## GitHub & Live Deployment

| Section | Link / Status |
| :--- | :--- |
| **GitHub Repository** | [github.com/deepzz1234/careertrack-mern](https://github.com/deepzz1234/careertrack-mern) |
| **Live Frontend (Vercel)** | [careertrack-mern-taupe.vercel.app](https://careertrack-mern-taupe.vercel.app) |
| **Live Backend API (Render)** | [careertrack-backend-77f1.onrender.com](https://careertrack-backend-77f1.onrender.com) |

Deployment is complete: the React frontend is hosted on Vercel and the Express API on Render. Note the Render free tier sleeps when idle, so the first request after inactivity may take noticeably longer while the service wakes up (see Known Limitations).

---

## Known Limitations

- Client-side job-type filtering and sorting operate on the full result set (no server-side pagination).
- Google Fonts (Inter) require network access; fallbacks keep layout intact if unavailable.
- Build produces a single JavaScript chunk (~819.75 kB) with a minor chunk-size (bundle-size) warning; code-splitting can be added later.
- Dark mode toggle persists in `localStorage`; clearing browser data resets the preference.
- **Render free-tier cold starts:** the backend sleeps when idle and the first request after inactivity can be slow while the service wakes.
- **Mongoose deprecation warning:** a Mongoose deprecation warning appears in logs during normal operation; it does not affect functionality and can be addressed in a future dependency update.

---

## Code0 Usage

Code0 (with OpenRouter) was used as the AI development assistant for this project. Full activity-by-activity records — including what Code0 generated and what the developer corrected or verified manually — are preserved in [`CODE0_USAGE.md`](./CODE0_USAGE.md).

In brief:

- **Code0-generated:** Express server skeleton, MongoDB connection helper, User model, JWT auth controller and middleware drafts, React frontend structure, and the premium UI redesign (including the dedicated Add Application page after developer feedback).
- **Manually corrected / verified by the developer:** middleware ordering and DB-before-listen startup, email-validation broadening, auth hardening (missing-body handling, byte-limit checks, stricter Bearer parsing, ObjectId validation), MongoDB Atlas DNS troubleshooting, routing fix for the Add Application page, independent manual testing, deployment, and final verification. The automated API test suite (`backend/tests/api.test.js`) was **initially generated by Code0**, then **corrected with ChatGPT assistance** (including the test-lifecycle fixes described above), and **manually executed and verified by the developer**.

## Future Enhancements

- Server-side pagination for job listings
- Saved search/filter profiles
- Email notifications for application status changes
- Integrated calendar view for interview dates
- Export/import application data (JSON/CSV)
- Company research integration (Glassdoor, LinkedIn)
- Advanced analytics (time-to-offer, success rates by industry)
- Multi-user teams / shared application tracking

---

## Developer

**Naramamidi Sai Deepak**

- GitHub: [github.com/deepzz1234](https://github.com/deepzz1234) — this project: [deepzz1234/careertrack-mern](https://github.com/deepzz1234/careertrack-mern)
- MERN stack developer focused on practical full-stack applications
- CareerTrack: Smart Job Application Tracker — portfolio project

---

*Built with MERN stack, Vite, React, Express, MongoDB Atlas, Mongoose, Recharts, and Lucide React icons.*
"""

## Application Screenshots

The screenshots below show CareerTrack using 50 fictional demo applications.

### Authentication

![Login page](screenshots/login.png)

### Dashboard Overview

![Dashboard overview](screenshots/dashboard.png)

### Analytics and Upcoming Interviews

![Application analytics and upcoming interviews](screenshots/analytics.png)

### Application Management

![Add application form](screenshots/add-application.png)

### Dark Mode

![Dark mode analytics](screenshots/dark-mode.png)

### Mobile Responsive Design

<p align="center">
  <img src="screenshots/mobile-dashboard.png" alt="Mobile dashboard" width="45%" />
  <img src="screenshots/mobile-analytics.png" alt="Mobile analytics" width="45%" />
</p>
