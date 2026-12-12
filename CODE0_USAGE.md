# Code0 Usage Summary — CareerTrack Development

**Project:** CareerTrack — Smart Job Application Tracker  
**Developer:** Naramamidi Sai Deepak  
**Documentation Date:** December 12, 2026  
**Technology Stack:** MongoDB, Express.js, React.js, Node.js  
**AI Development Tool:** Code0 with OpenRouter integration

## 1. Introduction

This document describes how Code0 was used during the development of CareerTrack, a full-stack MERN application designed to help users manage and track job applications.

Code0 was used for code generation, implementation assistance, frontend development and UI improvements. Generated solutions were reviewed, modified where necessary and independently tested by the developer.

The following sections document five core Code0-assisted backend development activities and additional frontend contributions. Prompt summaries are based on the available development history.

---

## 2. Activity 1 — Express Server Initialization

### Objective

Create a maintainable Express.js backend with environment configuration, middleware and API routing.

### Prompt Summary

Generate an Express.js server using CommonJS, dotenv, CORS, JSON request parsing, a health-check endpoint and centralized error handling.

### Generated Solution

Code0 assisted in creating:

- `backend/server.js`
- `backend/.env.example`
- Express application initialization
- JSON and URL-encoded request parsing
- CORS middleware
- Health-check endpoint
- 404 response handling
- Global error handling

### Developer Review and Corrections

- Ensured the server file was located inside the backend directory.
- Reviewed middleware execution order.
- Integrated database initialization before starting the HTTP server.
- Registered authentication, job application and dashboard routes during subsequent development.
- Used Node.js watch mode for local development.

### Independent Verification

- Executed `npm run dev`.
- Accessed `GET /api/health` and received a successful JSON response.
- Accessed an invalid endpoint and verified the error response.
- Verified backend startup on port 5000.

### Observed Outcome

The Express backend started successfully and provided the foundation for subsequent API development.

---

## 3. Activity 2 — MongoDB Atlas Connection

### Objective

Establish a database connection between the Express backend and MongoDB Atlas using Mongoose.

### Prompt Summary

Generate a `db.js` file for connecting MongoDB Atlas using Mongoose, CommonJS, async/await, try/catch and `process.env.MONGODB_URI`. Export the connection function and handle errors without exposing credentials.

### Generated Solution

Code0 generated a reusable database connection function in:

`backend/config/db.js`

The generated solution included:

- Environment variable validation.
- Asynchronous database connection.
- Connection timeout configuration.
- Success and failure logging.
- CommonJS module exports.

### Developer Review and Corrections

- Improved database connection error propagation.
- Increased the server selection timeout.
- Ensured database initialization completed before starting Express.
- Stored database credentials in an excluded `.env` file.

### Technical Challenge — DNS Resolution

The initial MongoDB Atlas connection failed with a Node.js DNS SRV `ECONNREFUSED` error.

The developer investigated the issue using:

- `nslookup`
- Node.js `dns.resolveSrv()`
- PowerShell `Test-NetConnection`

DNS resolution was successful after configuring Node.js to use alternative DNS servers.

The backend was restarted and the MongoDB Atlas connection was established successfully.

### Independent Verification

- Verified successful connection through backend startup logs.
- Registered a user and verified database persistence.
- Retrieved authenticated user information.
- Created and retrieved job application records.

### Observed Outcome

MongoDB Atlas integration was successful, and the application was able to store and retrieve persistent data.

---

## 4. Activity 3 — Mongoose User Model

### Objective

Create a User model supporting authentication and secure password storage.

### Prompt Summary

Create a Mongoose User model using CommonJS with:

- Required name between 2 and 50 characters.
- Required, unique, lowercase and validated email.
- Required password excluded from query results by default.
- Automatic timestamps.
- Password hashing handled by the authentication controller.

### Generated Solution

Code0 generated:

`backend/models/User.js`

The schema included:

| Field | Configuration |
|---|---|
| Name | Required, trimmed, 2–50 characters |
| Email | Required, unique, lowercase, trimmed and validated |
| Password | Required, excluded from queries by default |
| Timestamps | Automatically maintained |

The generated model also included JSON serialization logic to remove the password field.

### Developer Review and Corrections

The developer revised the generated email validation expression to support a broader range of valid email formats:

```javascript
/^[^\s@]+@[^\s@]+\.[^\s@]+$/
```

The model was reviewed before integrating it into the authentication controller.

### Independent Verification

- Loaded the User model using Node.js.
- Verified successful user registration.
- Verified duplicate email rejection.
- Verified invalid email rejection.
- Inspected the stored bcrypt password hash in MongoDB Atlas.
- Confirmed that authentication responses did not expose the password.

### Observed Outcome

The User model supported registration, validation and secure password storage.

---

## 5. Activity 4 — JWT Registration and Login Controllers

### Objective

Implement user registration and login using bcrypt password hashing and JWT authentication.

### Prompt Summary

Generate an authentication controller using Express.js, Mongoose, bcryptjs and jsonwebtoken.

Requirements included:

- Input validation.
- Email validation.
- Minimum password length of eight characters.
- bcrypt 72-byte password limit.
- Password hashing with 12 salt rounds.
- Duplicate email handling.
- Explicit password retrieval during login.
- Password comparison.
- JWT generation using environment variables.
- Appropriate HTTP status codes.
- Safe error responses.

### Generated Solution

Code0 generated:

`backend/controllers/authController.js`

The generated implementation provided:

- `registerUser`
- `loginUser`
- bcrypt password hashing and comparison.
- JWT generation.
- Duplicate email handling.
- Validation and error responses.

### Developer Review and Corrections

The developer improved the generated implementation by:

- Safely handling missing request bodies.
- Preserving password whitespace rather than modifying the original password.
- Rejecting blank passwords.
- Applying bcrypt's byte limit to the original password.
- Explicitly selecting the HS256 JWT signing algorithm.
- Improving safe error logging.
- Reviewing response structures to prevent password exposure.

### Independent Verification

The following scenarios were manually tested using Postman:

| Test Scenario | Observed Result |
|---|---|
| Valid registration | User registered successfully |
| Valid login | Login successful; JWT returned |
| Incorrect password | Invalid credentials |
| Duplicate email | Email already registered |
| Weak password | Validation error returned |
| Invalid email | Invalid email format |
| Password storage | bcrypt hash observed in MongoDB |

The 72-byte password restriction was implemented but was not independently tested as a separate boundary-value scenario.

### Observed Outcome

Registration and login worked successfully, and authenticated users received JWT tokens for accessing protected endpoints.

---

## 6. Activity 5 — JWT Authentication Middleware

### Objective

Restrict private API endpoints to authenticated users.

### Prompt Summary

Generate CommonJS JWT authentication middleware that:

- Extracts a Bearer token from the Authorization header.
- Verifies the token using `JWT_SECRET` and HS256.
- Extracts the user ID.
- Retrieves the corresponding user without the password.
- Attaches the authenticated user to `req.user`.
- Handles authentication failures and unexpected database errors.
- Exports the middleware as `protect`.

### Generated Solution

Code0 generated:

`backend/middleware/authMiddleware.js`

The implementation provided JWT verification, authenticated user retrieval and protected route handling.

### Developer Review and Corrections

The developer improved the generated middleware by:

- Implementing stricter Bearer header parsing.
- Validating MongoDB ObjectIds before database queries.
- Handling `NotBeforeError` in addition to invalid and expired token errors.
- Separating authentication failures from unexpected server errors.
- Avoiding unnecessary internal error details in responses and logs.

### Independent Verification

| Test Scenario | Observed Result |
|---|---|
| Missing authorization token | Authorization error returned |
| Invalid token | Unauthorized response returned |
| Valid token | User profile retrieved successfully |
| Authenticated dashboard request | Dashboard statistics returned |
| Authenticated job request | Job application data returned |

Expired-token handling was implemented but was not independently tested with an intentionally expired token.

User-specific database filtering was implemented, and cross-user authorization was subsequently verified by the automated API test suite (see Section 7.1): as User B, reading, updating and deleting User A's application each return `404`, and neither user's records appear in the other's list.

### Observed Outcome

Authenticated requests successfully accessed protected resources, while tested unauthenticated and invalid-token requests were rejected.

---

## 7. Additional Backend Development

The developer subsequently implemented and integrated:

- JobApplication Mongoose model.
- Job application CRUD controllers.
- Protected job application routes.
- Search by company name or job title.
- Application status filtering.
- User-specific database queries.
- Dashboard statistics using MongoDB aggregation.
- Input validation and centralized error handling.

Manual API testing verified job creation, retrieval, updating, search, status filtering, invalid application data rejection and dashboard statistics.

Deletion was also checked during browser-based functional testing.

### 7.1 Automated API Testing and Test Lifecycle Debugging

After the manual stages above, an automated API test suite was added using the **native Node.js test runner** (`node --test`, no external framework) in `backend/tests/api.test.js`, run with `npm test` from the `backend/` directory. **Code0 generated the initial automated test suite**; it was then **corrected with ChatGPT assistance** and **manually executed and verified by the developer** (see the attribution note at the end of this section). The suite runs against an **isolated local MongoDB database named `careertrack_test`** — never the production Atlas database — and asserts the database name before both startup and cleanup.

**Final verified result:**

| Item | Result |
|---|---|
| Total tests | 20 |
| Passed | 20 |
| Failed | 0 |
| Skipped | 0 |
| Execution time | 2.62 seconds |

Coverage includes the health check; registration (valid, duplicate email, invalid email, weak password); login (valid and incorrect password); missing/invalid token rejection; authenticated profile retrieval; job create/retrieve/update; missing-field and invalid-status validation; search and status filtering; dashboard statistics; delete (with 404-after-delete and dashboard-total checks); and **cross-user data isolation** — unauthorized read, update and delete of another user's application each return `404 Job application not found`, and neither user's records leak into the other's list or dashboard.

**Test lifecycle debugging.** Making the suite start and exit cleanly required four fixes:

1. **Ephemeral port discovery** — the original harness bound the server with `app.listen(0, "127.0.0.1", …)`, which asks the OS to assign a random ephemeral port, but then attempted to access the API using the literal port `0` instead of discovering the actual assigned port. Requests against port `0` cannot reach the server, so the harness failed to connect. The fix keeps binding port `0` and derives the base URL from `server.address().port` — the actual ephemeral port the OS assigned for that run.
2. **Server startup guard** — importing `server.js` for its Express `app` previously also executed the normal startup path. Startup and the SIGTERM/SIGINT handlers are now guarded by `if (require.main === module)`, so tests can require the app without side effects and own the listening socket themselves.
3. **Explicit server shutdown** — an `after()` lifecycle hook closes the HTTP server (`server.close(...)` with `server.closeAllConnections()` to release keep-alive sockets). The run logs confirm successful shutdown ("HTTP server closed successfully") instead of the process hanging on an open listener.
4. **Database cleanup and disconnection** — after closing the server, the hook deletes only the records that run created (test users matched by their per-run random-suffix emails, plus their job applications), guarded by an assertion that the connection is still `careertrack_test`, then disconnects Mongoose ("Test records cleaned successfully", "MongoDB disconnected successfully").

**Attribution:** Code0 generated the initial automated test suite. The test harness was subsequently corrected with ChatGPT assistance — including the lifecycle fixes above — and the corrected suite was manually executed and verified by the developer, who ran it to a clean 20/20 pass with successful server shutdown, test-record cleanup and MongoDB disconnection. Manual functional and responsive UI testing (browser) was likewise completed by the developer and is recorded in `README.md`.

### 7.2 Final Deployment

The application was published and deployed — earlier drafts of this document that described GitHub publication and live deployment as "pending" are superseded:

| Item | Location |
|---|---|
| GitHub repository | [github.com/deepzz1234/careertrack-mern](https://github.com/deepzz1234/careertrack-mern) |
| Live frontend | [careertrack-mern-taupe.vercel.app](https://careertrack-mern-taupe.vercel.app) (Vercel) |
| Live backend API | [careertrack-backend-77f1.onrender.com](https://careertrack-backend-77f1.onrender.com) (Render) |
| Demo account | `demo@careertrack.example` / `CareerTrack@Demo2026` — seeded with 50 fictional demo job applications |

No production credentials are recorded in this document or the repository.

---

## 8. Code0-Assisted React Frontend Development

### Objective

Develop a complete React frontend that integrates with the existing Express backend.

### Prompt Summary

Implement a modular React application using Vite, Axios, React Router, Lucide React and Recharts.

The requested features included authentication, protected routes, dashboard statistics, job application management, search, filtering, responsive layouts and error handling.

### Code0 Contribution

Code0 assisted in implementing:

- Reusable Axios configuration.
- Authentication context.
- Session restoration.
- Protected routes.
- Login and registration pages.
- Dashboard layout.
- Sidebar navigation.
- Job application management components.
- Search and filtering.
- Loading, empty and error states.
- Responsive styling.

### Developer Verification

The developer started the backend and frontend, logged into the application and verified that dashboard statistics reflected actual database records.

An initial frontend connection failure was resolved by restarting the backend server.

---

## 9. Premium UI Redesign

### Objective

Improve the application into a professional, responsive SaaS-style interface.

### Code0 Contribution

Code0 assisted with:

- CSS variable-based design system.
- Light and dark themes.
- Persistent theme preferences.
- Toast notifications.
- Collapsible sidebar.
- Mobile navigation drawer.
- Dedicated Add Application page.
- Dashboard statistics and visualizations.
- Recent applications and upcoming interview sections.
- Search, filtering and sorting.
- Responsive application tables and mobile cards.
- Structured application forms.
- Professional login and registration pages.
- Password visibility controls.
- Confirmation dialogs.
- Accessibility improvements.
- Dedicated 404 page.

### Developer Feedback

The initial frontend reused the application listing page for adding applications.

The developer identified this navigation issue and requested a dedicated Add Application page. Code0 subsequently implemented separate routes and improved the navigation experience.

### Verification Results

| Check | Result | Verification Source |
|---|---|---|
| ESLint | Exit code 0 | Code0 execution report |
| Production build | Exit code 0 | Code0 execution report |
| JavaScript bundle | 819.75 kB | Code0 build report |
| CSS bundle | 27.20 kB | Code0 build report |
| Login and dashboard | Working | Developer browser testing |
| Separate application routes | Working | Developer browser testing |
| Create, edit and delete | Working | Developer browser testing |
| Search and filtering | Working | Developer browser testing |
| Dark mode persistence | Working | Developer browser testing |
| Responsive layout | Checked | Developer browser testing |
| Logout and login | Working | Developer browser testing |

Automated accessibility testing and comprehensive end-to-end security testing were not performed.

---

## 10. Responsible AI Usage

Code0 was used as a development assistant rather than as a replacement for developer review.

The development workflow followed these steps:

1. Define the feature requirements.
2. Provide a focused prompt to Code0.
3. Review the generated solution.
4. Correct implementation issues where necessary.
5. Integrate the solution into the application.
6. Independently test the resulting functionality.
7. Document observed results and remaining limitations.

The developer retained responsibility for implementation decisions, database configuration, debugging, security review and functional verification.

---

## 11. Challenges and Limitations

### Code0 Execution Delays

Some multi-file operations and documentation requests experienced extended processing times.

Focused prompts and chat-only code generation were used where appropriate to reduce unnecessary tool execution.

### OpenRouter Request Limits

Free-model request limits were encountered during development. Requests were minimized by grouping related implementation tasks and manually reviewing generated code.

### MongoDB DNS Resolution

The initial database connection required DNS troubleshooting and a Node.js DNS configuration workaround.

### Application Limitations

- JWT tokens are stored in localStorage, which introduces potential XSS-related security risks.
- Email ownership verification is not implemented.
- Password recovery is not implemented.
- Interview dates can be tracked, but automated email or push reminders are not implemented.
- Application pagination is not implemented.
- The production build reports a frontend bundle-size (chunk-size) warning.
- A Mongoose deprecation warning appears in logs during normal operation; it does not affect functionality.
- The backend runs on the Render free tier, so cold starts after idle periods can make the first request slow.
- Automated API testing now covers the backend (20/20 passing, Section 7.1); automated frontend/end-to-end testing remains future work.
- Expired-token handling remains code-reviewed only; cross-user authorization is now verified by automated test 18.

---

## 12. Future Improvements

- Email verification and password recovery.
- Secure HttpOnly cookie-based authentication.
- Automated interview reminders.
- Server-side pagination.
- Lazy loading and bundle optimization.
- Automated frontend / end-to-end testing (automated backend API testing is complete — Section 7.1).
- Additional security testing.
- Continuous integration and deployment.

---

## 13. Conclusion

Code0 contributed to backend scaffolding, MongoDB integration, authentication implementation, React frontend development and the premium UI redesign of CareerTrack.

The developer reviewed generated solutions, corrected implementation issues, resolved database connectivity problems and independently verified core application workflows.

The project is complete for submission: local development, manual functional and responsive UI testing, and automated API testing (20/20 passing against the isolated `careertrack_test` database, with clean server shutdown, record cleanup and MongoDB disconnection) are all verified, and the application is published on GitHub and deployed live (see Section 7.2).

CareerTrack demonstrates practical full-stack MERN development, responsible AI-assisted implementation, debugging, API integration and application design.

---

**Developer:** Naramamidi Sai Deepak  
**Project:** CareerTrack — Smart Job Application Tracker  
**Documentation Date:** December 12, 2026