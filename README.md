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

After implementation:

- Run `npm run lint` and fix any errors
- Run `npm run build` and fix errors
- Verify routing configuration (Applications vs Add Application distinct routes)
- Review responsive layouts (sidebar collapse, mobile drawer, stacked auth pages)
- Verify dark mode persistence in `localStorage`
- Verify expired token handling clears session and redirects to login
- Verify no hardcoded application data — all data sourced from API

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

> **Not independently verified:** Expired-token behaviour, rejection of passwords exceeding 72 bytes, and cross-user authorization were confirmed in code review only; no actual test evidence is recorded for these cases in this documentation session.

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

| Section | Status |
| :--- | :--- |
| **GitHub Repository** | Pending — repository to be linked |
| **Live Deployment** | Pending — Vercel/Netlify/Fly.io deployment to be configured |

---

## Known Limitations

- Client-side job-type filtering and sorting operate on the full result set (no server-side pagination).
- Google Fonts (Inter) require network access; fallbacks keep layout intact if unavailable.
- Build produces a single JavaScript chunk (~819.75 kB) with a minor chunk-size warning; code-splitting can be added later.
- Dark mode toggle persists in `localStorage`; clearing browser data resets the preference.
- No automated test suite is included; all validation is manual via dev server.

---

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

- GitHub: [github.com/naramamidisai](https://github.com/naramamidisai)
- MERN stack developer focused on practical full-stack applications
- CareerTrack: Smart Job Application Tracker — portfolio project

---

*Built with MERN stack, Vite, React, Express, MongoDB Atlas, Mongoose, Recharts, and Lucide React icons.*
"""