/**
 * CareerTrack demo-account seed script.
 *
 * Registers (or logs into) the demo account via the production REST API and
 * inserts 50 fictional job applications, skipping any that already exist
 * (by company + title + application date), so it is safe to rerun.
 *
 * Credentials are read from environment variables — never hardcode them:
 *   DEMO_NAME      account display name
 *   DEMO_EMAIL     account email
 *   DEMO_PASSWORD  account password
 *   API_URL        optional base URL (default: production Render API)
 *
 * Example (Windows cmd):
 *   set "DEMO_NAME=CareerTrack Demo" && set "DEMO_EMAIL=demo@example.com" && set "DEMO_PASSWORD=..." && node scripts\seed-demo.js
 */

const API_URL = (process.env.API_URL || "https://careertrack-backend-77f1.onrender.com/api").replace(/\/$/, "");
const DEMO_NAME = process.env.DEMO_NAME;
const DEMO_EMAIL = process.env.DEMO_EMAIL;
const DEMO_PASSWORD = process.env.DEMO_PASSWORD;

if (!DEMO_NAME || !DEMO_EMAIL || !DEMO_PASSWORD) {
  console.error("Missing DEMO_NAME, DEMO_EMAIL or DEMO_PASSWORD environment variables.");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fetch with retries on network errors / 5xx (Render cold starts). */
async function api(path, options = {}, retries = 3) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      });
      const body = await res.json().catch(() => ({}));
      if ([502, 503, 504].includes(res.status) && attempt < retries) {
        console.log(`  ${path} returned ${res.status}, retrying…`);
        await sleep(5000 * (attempt + 1));
        continue;
      }
      return { status: res.status, ok: res.ok, body };
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        console.log(`  ${path} network error (${err.message}), retrying…`);
        await sleep(5000 * (attempt + 1));
      }
    }
  }
  throw lastError;
}

// ---------- Fictional seed data (all companies/roles are invented) ----------
const COMPANIES = [
  "Northwind Labs", "PixelForge", "Nimbus Systems", "BrightStack", "CodeCanvas",
  "DataNest", "CloudHarbor", "SkillBridge", "VertexWorks", "LoopLight",
  "TechTide", "AppSprint", "BlueCanvas", "ForgeLine", "ZenithSoft",
  "OrbitIQ", "PixelPeak", "SwiftStack", "NovaWorks", "Everline",
  "CoreCraft", "MetroMinds", "QuantumQuill", "NextArena", "SmartNest",
];

const TITLES = [
  "Frontend Developer", "Backend Developer", "Full-Stack Developer", "React Developer",
  "Node.js Engineer", "UI Engineer", "Software Engineer", "Web Developer",
  "JavaScript Developer", "Product Engineer", "Junior Developer", "API Developer",
];

const LOCATIONS = [
  "Bengaluru, India", "Remote (India)", "Hyderabad, India", "Pune, India",
  "Chennai, India", "Remote (Global)", "Mumbai, India", "Delhi NCR, India",
  "Kolkata, India", "Ahmedabad, India", "Jaipur, India", "Work from Home",
];

const SALARIES = [
  "₹4–6 LPA", "₹6–9 LPA", "₹5–8 LPA", "$70k–$90k",
  "₹8–12 LPA", "$85k–$110k", "₹3.5–5 LPA", "₹10–14 LPA",
];

const JOB_TYPE_PATTERN = ["Full-time", "Full-time", "Internship", "Contract", "Part-time", "Other", "Full-time"];

const NOTES_BY_STATUS = {
  Applied: [
    "Submitted application and completed the online form. Awaiting a response from the recruiter.",
    "Applied via the company careers page and saved the posting link for reference.",
    "Application submitted. Tailored resume to the role requirements.",
  ],
  Assessment: [
    "Completed the online coding assessment and moved to the next screening stage.",
    "Cleared the first screening and finished the take-home task.",
    "Passed the aptitude round; waiting for the technical assessment result.",
  ],
  Interview: [
    "Interview scheduled with the hiring manager. Preparing portfolio and answers.",
    "Technical interview lined up. Reviewing system design basics.",
    "HR interview scheduled; preparing introductions and salary expectations.",
  ],
  Selected: [
    "Cleared all interview rounds and received an offer discussion.",
    "Selected after the final round; discussing joining formalities.",
    "Offer received. Reviewing compensation and start date.",
  ],
  Rejected: [
    "Received a rejection email after the interview. Requested feedback.",
    "Not selected after the final round. Role moved ahead with another candidate.",
    "Application rejected at screening stage.",
  ],
  Withdrawn: [
    "Withdrew the application after accepting another opportunity.",
    "Candidate withdrew before the interview stage.",
    "Withdrew application due to role location constraints.",
  ],
};

const STATUS_COUNTS = { Applied: 20, Assessment: 10, Interview: 8, Selected: 4, Rejected: 6, Withdrawn: 2 };

function buildSeedJobs() {
  // Exact status plan, deterministically shuffled so statuses spread over time.
  const statuses = Object.entries(STATUS_COUNTS).flatMap(([s, n]) => Array(n).fill(s));
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = statuses.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [statuses[i], statuses[j]] = [statuses[j], statuses[i]];
  }

  const slug = (v) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const iso = (d) => d.toISOString().slice(0, 10);
  const base = new Date(Date.UTC(2026, 8, 2)); // 2026-09-02
  const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

  return statuses.map((status, i) => {
    const companyName = COMPANIES[i % COMPANIES.length];
    const jobTitle = TITLES[(i + Math.floor(i / COMPANIES.length) * 4) % TITLES.length];
    const applicationDate = addDays(base, i * 2);

    let interviewDate = null;
    if (status === "Interview") interviewDate = iso(addDays(new Date(Date.UTC(2026, 11, 15)), i % 12));
    else if (status === "Selected") interviewDate = iso(addDays(applicationDate, 21));
    else if (status === "Assessment" && i % 2 === 0) interviewDate = iso(addDays(applicationDate, 12));
    else if (status === "Rejected" && i % 3 === 0) interviewDate = iso(addDays(applicationDate, 18));

    const templates = NOTES_BY_STATUS[status];
    return {
      companyName,
      jobTitle,
      location: LOCATIONS[i % LOCATIONS.length],
      jobType: JOB_TYPE_PATTERN[i % JOB_TYPE_PATTERN.length],
      salary: SALARIES[(i + Math.floor(i / 3)) % SALARIES.length],
      applicationDate: iso(applicationDate),
      status,
      jobLink: `https://example.com/careers/${slug(companyName)}-${slug(jobTitle)}`,
      interviewDate,
      notes: `[FICTIONAL DEMO DATA] ${templates[i % templates.length]} Reference ID: DEMO-${1001 + i}.`,
    };
  });
}

const keyOf = (j) =>
  `${(j.companyName || "").trim().toLowerCase()}|${(j.jobTitle || "").trim().toLowerCase()}|${String(j.applicationDate || "").slice(0, 10)}`;

async function main() {
  console.log(`API: ${API_URL}`);
  console.log(`Demo account: ${DEMO_EMAIL}`);

  // 1) Register; if the account already exists, fall through to login.
  const reg = await api("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: DEMO_NAME, email: DEMO_EMAIL, password: DEMO_PASSWORD }),
  });
  if (reg.status === 201) {
    console.log("Registration: account created.");
  } else if (reg.status === 409) {
    console.log("Registration: account already exists, logging in instead.");
  } else {
    console.log(`Registration returned ${reg.status}: ${reg.body.message || "unknown error"}`);
  }

  // 2) Authenticate (also verifies demo login works).
  const loginRes = await api("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: DEMO_EMAIL, password: DEMO_PASSWORD }),
  });
  if (!loginRes.ok || !loginRes.body.token) {
    console.error(`Login failed (${loginRes.status}): ${loginRes.body.message || "no token returned"}`);
    process.exit(1);
  }
  console.log("Login: successful (demo login works).");
  const authHeaders = { Authorization: `Bearer ${loginRes.body.token}` };

  // 3) Fetch existing applications to avoid duplicates on rerun.
  const existingRes = await api("/jobs", { headers: authHeaders });
  const existing = Array.isArray(existingRes.body.jobs) ? existingRes.body.jobs : [];
  const existingKeys = new Set(existing.map(keyOf));
  console.log(`Existing applications for demo account: ${existing.length}`);

  // 4) Insert the 50 fictional applications that are missing.
  const seedJobs = buildSeedJobs();
  const planned = seedJobs.reduce((acc, j) => ({ ...acc, [j.status]: (acc[j.status] || 0) + 1 }), {});
  console.log("Planned distribution:", planned);

  let inserted = 0;
  let skipped = 0;
  const failures = [];

  for (const job of seedJobs) {
    if (existingKeys.has(keyOf(job))) {
      skipped++;
      continue;
    }
    try {
      const res = await api("/jobs", { method: "POST", headers: authHeaders, body: JSON.stringify(job) }, 2);
      if (res.ok) {
        inserted++;
        existingKeys.add(keyOf(job));
      } else {
        failures.push({ companyName: job.companyName, jobTitle: job.jobTitle, status: res.status, message: res.body.message || "insert failed" });
      }
    } catch (err) {
      failures.push({ companyName: job.companyName, jobTitle: job.jobTitle, status: "network", message: err.message });
    }
  }

  console.log(`Inserted successful: ${inserted}`);
  console.log(`Skipped (already existed): ${skipped}`);
  console.log(`Failed insertions: ${failures.length}`);
  failures.forEach((f) => console.log(`  FAILED ${f.companyName} / ${f.jobTitle} (${f.status}): ${f.message}`));

  // 5) Verify dashboard statistics.
  const statsRes = await api("/dashboard/stats", { headers: authHeaders });
  if (statsRes.ok) {
    console.log("Dashboard stats:", JSON.stringify(statsRes.body.stats));
  } else {
    console.log(`Dashboard stats request failed (${statsRes.status}): ${statsRes.body.message || "unknown error"}`);
  }

  const finalRes = await api("/jobs", { headers: authHeaders });
  const finalJobs = Array.isArray(finalRes.body.jobs) ? finalRes.body.jobs : [];
  console.log(`Total applications now stored for demo account: ${finalJobs.length}`);

  if (failures.length > 0) process.exit(2);
}

main().catch((err) => {
  console.error("Seed script error:", err.message);
  process.exit(1);
});