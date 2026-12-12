const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { randomUUID } = require("node:crypto");

// ============================================
// 1. TEST DATABASE CONFIGURATION
// ============================================

const TEST_DB_NAME = "careertrack_test";
const TEST_URI =
  "mongodb://127.0.0.1:27017/careertrack_test";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = TEST_URI;
process.env.JWT_SECRET =
  "careertrack-test-only-secret-not-for-production";
process.env.JWT_EXPIRE = "1h";

const User = require("../models/User");
const JobApplication = require("../models/JobApplication");

let BASE_URL;
let server;

// ============================================
// 2. TEST DATA
// ============================================

const stamp = randomUUID();

const userA = {
  name: "Test User A",
  email: `test-a-${stamp}@careertrack.test`,
  password: "TestPassword123!",
};

const userB = {
  name: "Test User B",
  email: `test-b-${stamp}@careertrack.test`,
  password: "TestPassword456!",
};

const weakEmail = `weak-${stamp}@careertrack.test`;

let tokenA;
let tokenB;
let userAId;
let jobA1;
let jobA2;
let jobB1;

// ============================================
// 3. SERVER AND DATABASE STARTUP
// ============================================

before(async () => {
  await mongoose.connect(TEST_URI, {
    dbName: TEST_DB_NAME,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
    socketTimeoutMS: 10000,
  });

  assert.equal(
    mongoose.connection.name,
    TEST_DB_NAME,
    "Tests must use careertrack_test only"
  );

  await Promise.all([
    User.init(),
    JobApplication.init(),
  ]);

  const app = require("../server");

  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve);
    server.once("error", reject);
  });

  BASE_URL = `http://127.0.0.1:${server.address().port}`;

  console.log("====================================");
  console.log("CareerTrack Automated API Tests");
  console.log("Database:", mongoose.connection.name);
  console.log("Server:", BASE_URL);
  console.log("Environment:", process.env.NODE_ENV);
  console.log("====================================");
}, { timeout: 30000 });

// ============================================
// 4. CLEANUP AND SERVER SHUTDOWN
// ============================================

after(async () => {
  try {
    if (server && server.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });

        server.closeAllConnections();
      });

      console.log("HTTP server closed successfully");
    }
  } finally {
    try {
      if (mongoose.connection.readyState === 1) {
        assert.equal(
          mongoose.connection.name,
          TEST_DB_NAME,
          "Cleanup must use test database only"
        );

        const emails = [
          userA.email,
          userB.email,
          weakEmail,
        ];

        const users = await User.find({
          email: { $in: emails },
        }).select("_id");

        const userIds = users.map((user) => user._id);

        if (userIds.length > 0) {
          await JobApplication.deleteMany({
            user: { $in: userIds },
          });
        }

        await User.deleteMany({
          email: { $in: emails },
        });

        console.log("Test records cleaned successfully");
      }
    } finally {
      await mongoose.disconnect();

      console.log("MongoDB disconnected successfully");
    }
  }
}, { timeout: 30000 });

// ============================================
// 5. API REQUEST HELPER
// ============================================

async function api(
  path,
  { method = "GET", body, token } = {}
) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    signal: AbortSignal.timeout(10000),

    headers: {
      "Content-Type": "application/json",
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    },

    body:
      body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });

  const data = await res.json();

  return {
    status: res.status,
    body: data,
  };
}

const testOptions = {
  timeout: 30000,
};

// ============================================
// TEST 1: API HEALTH CHECK
// ============================================

test("1. API health check", testOptions, async () => {
  const res = await api("/api/health");

  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");

  assert.equal(
    res.body.message,
    "CareerTrack API is running"
  );

  assert.equal(res.body.environment, "test");
});

// ============================================
// TEST 2: VALID USER REGISTRATION
// ============================================

test(
  "2. Valid user registration",
  testOptions,
  async () => {
    const res = await api("/api/auth/register", {
      method: "POST",
      body: userA,
    });

    assert.equal(res.status, 201);

    assert.equal(
      res.body.message,
      "User registered successfully"
    );

    assert.ok(res.body.token);
    assert.equal(res.body.user.email, userA.email);
    assert.equal(res.body.user.name, userA.name);
    assert.ok(res.body.user.id);

    assert.equal(res.body.password, undefined);
    assert.equal(res.body.user.password, undefined);

    tokenA = res.body.token;
    userAId = res.body.user.id;
  }
);

// ============================================
// TEST 3: DUPLICATE EMAIL
// ============================================

test(
  "3. Duplicate email registration",
  testOptions,
  async () => {
    const res = await api("/api/auth/register", {
      method: "POST",
      body: userA,
    });

    assert.equal(res.status, 409);

    assert.equal(
      res.body.message,
      "Email already registered"
    );
  }
);

// ============================================
// TEST 4: INVALID EMAIL
// ============================================

test(
  "4. Invalid email validation",
  testOptions,
  async () => {
    const res = await api("/api/auth/register", {
      method: "POST",

      body: {
        name: "Bad Email",
        email: "not-an-email",
        password: "StrongPass123!",
      },
    });

    assert.equal(res.status, 400);

    assert.equal(
      res.body.message,
      "Invalid email format"
    );
  }
);

// ============================================
// TEST 5: WEAK PASSWORD
// ============================================

test(
  "5. Weak password validation",
  testOptions,
  async () => {
    const res = await api("/api/auth/register", {
      method: "POST",

      body: {
        name: "Weak Password",
        email: weakEmail,
        password: "short",
      },
    });

    assert.equal(res.status, 400);

    assert.match(
      res.body.message,
      /at least 8 characters/
    );
  }
);

// ============================================
// TEST 6: SUCCESSFUL LOGIN
// ============================================

test(
  "6. Successful login",
  testOptions,
  async () => {
    const res = await api("/api/auth/login", {
      method: "POST",

      body: {
        email: userA.email,
        password: userA.password,
      },
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.message, "Login successful");
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, userA.email);

    tokenA = res.body.token;
  }
);

// ============================================
// TEST 7: INCORRECT PASSWORD
// ============================================

test(
  "7. Incorrect password rejection",
  testOptions,
  async () => {
    const res = await api("/api/auth/login", {
      method: "POST",

      body: {
        email: userA.email,
        password: "WrongPassword999!",
      },
    });

    assert.equal(res.status, 401);

    assert.equal(
      res.body.message,
      "Invalid credentials"
    );
  }
);

// ============================================
// TEST 8: MISSING TOKEN
// ============================================

test(
  "8. Missing authentication token",
  testOptions,
  async () => {
    const res = await api("/api/jobs");

    assert.equal(res.status, 401);

    assert.equal(
      res.body.message,
      "Not authorized, token missing"
    );
  }
);

// ============================================
// TEST 9: INVALID TOKEN
// ============================================

test(
  "9. Invalid authentication token",
  testOptions,
  async () => {
    const res = await api("/api/jobs", {
      token: "invalid.token.value",
    });

    assert.equal(res.status, 401);

    assert.equal(
      res.body.message,
      "Unauthorized, token expired or invalid"
    );
  }
);

// ============================================
// TEST 10: AUTHENTICATED PROFILE
// ============================================

test(
  "10. Authenticated profile retrieval",
  testOptions,
  async () => {
    const res = await api("/api/auth/me", {
      token: tokenA,
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.user.id, userAId);
    assert.equal(res.body.user.email, userA.email);
    assert.equal(res.body.user.password, undefined);
  }
);

// ============================================
// TEST 11: CREATE JOB APPLICATION
// ============================================

test(
  "11. Create job application",
  testOptions,
  async () => {
    const payload = {
      companyName: "TestCorp Alpha",
      jobTitle: "Frontend Developer",
      location: "Remote",
      jobType: "Full-time",
      salary: "6-9 LPA",
      applicationDate: "2026-12-01",
      status: "Applied",
      jobLink: "https://example.com/jobs/frontend",
      interviewDate: null,
      notes: "API integration test record.",
    };

    const res = await api("/api/jobs", {
      method: "POST",
      token: tokenA,
      body: payload,
    });

    assert.equal(res.status, 201);

    assert.equal(
      res.body.message,
      "Job application created successfully"
    );

    assert.equal(
      res.body.job.companyName,
      payload.companyName
    );

    assert.equal(res.body.job.status, "Applied");

    jobA1 = res.body.job;

    const res2 = await api("/api/jobs", {
      method: "POST",
      token: tokenA,

      body: {
        ...payload,
        companyName: "TestCorp Beta",
        status: "Interview",
        interviewDate: "2026-12-20",
      },
    });

    assert.equal(res2.status, 201);

    jobA2 = res2.body.job;

    assert.ok(jobA1._id);
    assert.ok(jobA2._id);
  }
);

// ============================================
// TEST 12: RETRIEVE JOB APPLICATION
// ============================================

test(
  "12. Retrieve job application",
  testOptions,
  async () => {
    assert.ok(jobA1, "Job creation must succeed first");

    const res = await api(
      `/api/jobs/${jobA1._id}`,
      {
        token: tokenA,
      }
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.job._id, jobA1._id);

    assert.equal(
      res.body.job.companyName,
      "TestCorp Alpha"
    );
  }
);

// ============================================
// TEST 13: UPDATE JOB APPLICATION
// ============================================

test(
  "13. Update job application",
  testOptions,
  async () => {
    assert.ok(jobA1, "Job creation must succeed first");

    const res = await api(
      `/api/jobs/${jobA1._id}`,
      {
        method: "PUT",
        token: tokenA,

        body: {
          status: "Assessment",
          notes: "Updated by API integration test.",
        },
      }
    );

    assert.equal(res.status, 200);

    assert.equal(
      res.body.message,
      "Job application updated successfully"
    );

    assert.equal(
      res.body.job.status,
      "Assessment"
    );

    assert.equal(
      res.body.job.notes,
      "Updated by API integration test."
    );

    jobA1 = res.body.job;
  }
);

// ============================================
// TEST 14: MISSING REQUIRED FIELDS
// ============================================

test(
  "14. Missing required job fields",
  testOptions,
  async () => {
    const res = await api("/api/jobs", {
      method: "POST",
      token: tokenA,

      body: {
        location: "Remote",
      },
    });

    assert.equal(res.status, 400);

    assert.equal(
      res.body.message,
      "Invalid job application data"
    );
  }
);

// ============================================
// TEST 15: INVALID APPLICATION STATUS
// ============================================

test(
  "15. Invalid application status",
  testOptions,
  async () => {
    const res = await api("/api/jobs", {
      method: "POST",
      token: tokenA,

      body: {
        companyName: "BadStatus Co",
        jobTitle: "Tester",
        applicationDate: "2026-12-01",
        status: "Hired",
      },
    });

    assert.equal(res.status, 400);

    assert.equal(
      res.body.message,
      "Invalid job application data"
    );
  }
);

// ============================================
// TEST 16: SEARCH APPLICATIONS
// ============================================

test(
  "16. Search applications by company",
  testOptions,
  async () => {
    const res = await api(
      "/api/jobs?search=TestCorp",
      {
        token: tokenA,
      }
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 2);

    assert.ok(
      res.body.jobs.every((job) =>
        job.companyName.startsWith("TestCorp")
      )
    );
  }
);

// ============================================
// TEST 17: FILTER APPLICATIONS
// ============================================

test(
  "17. Filter applications by status",
  testOptions,
  async () => {
    const res = await api(
      "/api/jobs?status=Interview",
      {
        token: tokenA,
      }
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 1);

    assert.equal(
      res.body.jobs[0].status,
      "Interview"
    );

    assert.equal(
      res.body.jobs[0].companyName,
      "TestCorp Beta"
    );
  }
);

// ============================================
// TEST 18: CROSS-USER DATA ISOLATION
// ============================================

test(
  "18. Cross-user data isolation",
  testOptions,
  async () => {
    assert.ok(jobA1, "Job creation must succeed first");

    const regB = await api("/api/auth/register", {
      method: "POST",
      body: userB,
    });

    assert.equal(regB.status, 201);

    tokenB = regB.body.token;

    // User B must not see User A's jobs.

    const listB = await api("/api/jobs", {
      token: tokenB,
    });

    assert.equal(listB.status, 200);
    assert.equal(listB.body.count, 0);

    assert.ok(
      !listB.body.jobs.some(
        (job) => job._id === jobA1._id
      )
    );

    // User B cannot retrieve User A's job.

    const getA = await api(
      `/api/jobs/${jobA1._id}`,
      {
        token: tokenB,
      }
    );

    assert.equal(getA.status, 404);

    assert.equal(
      getA.body.message,
      "Job application not found"
    );

    // User B cannot update User A's job.

    const updateA = await api(
      `/api/jobs/${jobA1._id}`,
      {
        method: "PUT",
        token: tokenB,

        body: {
          status: "Rejected",
        },
      }
    );

    assert.equal(updateA.status, 404);

    // User B cannot delete User A's job.

    const deleteA = await api(
      `/api/jobs/${jobA1._id}`,
      {
        method: "DELETE",
        token: tokenB,
      }
    );

    assert.equal(deleteA.status, 404);

    // User B creates their own application.

    const createB = await api("/api/jobs", {
      method: "POST",
      token: tokenB,

      body: {
        companyName: "TestCorp Gamma",
        jobTitle: "Backend Developer",
        applicationDate: "2026-12-02",
        status: "Applied",
      },
    });

    assert.equal(createB.status, 201);

    jobB1 = createB.body.job;

    // User A cannot see User B's application.

    const listA = await api("/api/jobs", {
      token: tokenA,
    });

    assert.equal(listA.status, 200);

    assert.ok(
      !listA.body.jobs.some(
        (job) => job._id === jobB1._id
      )
    );
  }
);

// ============================================
// TEST 19: DASHBOARD STATISTICS
// ============================================

test(
  "19. Dashboard statistics verification",
  testOptions,
  async () => {
    const res = await api(
      "/api/dashboard/stats",
      {
        token: tokenA,
      }
    );

    assert.equal(res.status, 200);

    const { stats } = res.body;

    assert.equal(stats.total, 2);
    assert.equal(stats.Assessment, 1);
    assert.equal(stats.Interview, 1);
    assert.equal(stats.Applied, 0);
    assert.equal(stats.Selected, 0);
    assert.equal(stats.Rejected, 0);
    assert.equal(stats.Withdrawn, 0);

    const resB = await api(
      "/api/dashboard/stats",
      {
        token: tokenB,
      }
    );

    assert.equal(resB.status, 200);
    assert.equal(resB.body.stats.total, 1);
    assert.equal(resB.body.stats.Applied, 1);
  }
);

// ============================================
// TEST 20: DELETE JOB APPLICATION
// ============================================

test(
  "20. Delete job application",
  testOptions,
  async () => {
    assert.ok(jobA1, "Job creation must succeed first");

    const res = await api(
      `/api/jobs/${jobA1._id}`,
      {
        method: "DELETE",
        token: tokenA,
      }
    );

    assert.equal(res.status, 200);

    assert.equal(
      res.body.message,
      "Job application deleted successfully"
    );

    const check = await api(
      `/api/jobs/${jobA1._id}`,
      {
        token: tokenA,
      }
    );

    assert.equal(check.status, 404);

    // Verify dashboard reflects deletion.

    const dashboard = await api(
      "/api/dashboard/stats",
      {
        token: tokenA,
      }
    );

    assert.equal(dashboard.status, 200);
    assert.equal(dashboard.body.stats.total, 1);
    assert.equal(dashboard.body.stats.Assessment, 0);
    assert.equal(dashboard.body.stats.Interview, 1);

    // Remaining test records are removed
    // by the after() lifecycle hook.
  }
);