import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  LayoutGrid,
  Send,
  ClipboardList,
  CalendarClock,
  Trophy,
  XCircle,
  Undo2,
  Percent,
  Plus,
  ArrowRight,
  CalendarDays,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import {
  STATUSES,
  STATUS_COLORS,
  STATUS_ICON_KEYS,
  formatDate,
  errorMessage,
} from "../context/constants";
import Avatar from "../components/ui/Avatar";
import StatusBadge from "../components/ui/StatusBadge";
import {
  EmptyState,
  SkeletonBlock,
  StatCardSkeleton,
} from "../components/ui/Feedback";

const STATUS_ICONS = {
  send: Send,
  clipboard: ClipboardList,
  calendar: CalendarClock,
  trophy: Trophy,
  x: XCircle,
  undo: Undo2,
};

const EMPTY_STATS = {
  total: 0, Applied: 0, Assessment: 0, Interview: 0,
  Selected: 0, Rejected: 0, Withdrawn: 0,
};

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="chart-tooltip">
      <strong>{label || item.name}</strong>
      <span>{item.value} application{item.value === 1 ? "" : "s"}</span>
    </div>
  );
};

/** Split a Date into display parts for the interviews list. */
const dateParts = (value) => {
  const d = new Date(value);
  return {
    day: d.toLocaleDateString(undefined, { day: "numeric" }),
    month: d.toLocaleDateString(undefined, { month: "short" }),
    weekday: d.toLocaleDateString(undefined, { weekday: "short" }),
    full: formatDate(value),
  };
};

const Dashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [statsRes, jobsRes] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/jobs"),
        ]);
        if (cancelled) return;
        setStats({ ...EMPTY_STATS, ...(statsRes.data.stats || {}) });
        setRecentJobs(Array.isArray(jobsRes.data.jobs) ? jobsRes.data.jobs : []);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "Failed to load dashboard data."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  const selectionRate = useMemo(() => {
    if (!stats || !stats.total) return 0;
    return Math.round((stats.Selected / stats.total) * 100);
  }, [stats]);

  const distribution = useMemo(
    () =>
      (stats ? STATUSES : [])
        .map((s) => ({ name: s, value: stats[s] || 0 }))
        .filter((d) => d.value > 0),
    [stats],
  );

  const barData = useMemo(
    () => STATUSES.map((s) => ({ status: s, count: stats?.[s] || 0 })),
    [stats],
  );

  const upcomingInterviews = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return recentJobs
      .filter(
        (j) =>
          j.status === "Interview" &&
          j.interviewDate &&
          !Number.isNaN(new Date(j.interviewDate).getTime()) &&
          new Date(j.interviewDate) >= now,
      )
      .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate))
      .slice(0, 5);
  }, [recentJobs]);

  const recentFive = recentJobs.slice(0, 5);
  const chartGrid = theme === "dark" ? "#1d2a44" : "#e3e9f2";
  const chartText = theme === "dark" ? "#8fa1ba" : "#64748b";

  const statCards = stats
    ? [
        { label: "Total applications", value: stats.total, icon: LayoutGrid, color: "#6366f1" },
        ...STATUSES.map((s) => ({
          label: s,
          value: stats[s] || 0,
          icon: STATUS_ICONS[STATUS_ICON_KEYS[s]],
          color: STATUS_COLORS[s],
        })),
        { label: "Selection rate", value: `${selectionRate}%`, icon: Percent, color: "#0ea5e9" },
      ]
    : [];

  return (
    <div>
      {/* Greeting */}
      <div className="dash-greeting">
        <div className="dash-greeting-row">
          <div>
            <p className="greeting-date">{today}</p>
            <h1 className="greeting-title">Welcome back, {firstName}</h1>
            <p className="greeting-sub">
              Here’s a clear view of your job search — every application,
              interview and outcome, updated live from your tracker.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => navigate("/jobs/add")}
          >
            <Plus size={18} aria-hidden="true" /> New Application
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message" role="alert">
          <AlertCircle size={17} aria-hidden="true" /> {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="stats-grid" aria-label="Application statistics">
        {loading || !stats
          ? Array.from({ length: 8 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map(({ label, value, icon: Icon, color }) => (
              <div className="stat-card" key={label} style={{ "--stat-color": color }}>
                <div className="stat-top">
                  <span className="stat-icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                </div>
                <p className="stat-value">{value}</p>
                <p className="stat-label">{label}</p>
              </div>
            ))}
      </div>

      {/* Charts */}
      <div className="dash-grid" style={{ marginBottom: "var(--space-4)" }}>
        <section className="panel panel-span-5" aria-labelledby="donut-title">
          <h3 id="donut-title">Status distribution</h3>
          <p className="panel-sub">How your applications break down right now.</p>
          {loading ? (
            <SkeletonBlock className="sk-line-lg" />
          ) : distribution.length === 0 ? (
            <div className="panel-empty">
              <LayoutGrid size={28} aria-hidden="true" />
              <p>No applications yet — your distribution chart will appear here.</p>
            </div>
          ) : (
            <>
              <div style={{ width: "100%", height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="88%"
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {distribution.map((d) => (
                        <Cell key={d.name} fill={STATUS_COLORS[d.name]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-legend">
                {distribution.map((d) => (
                  <span className="legend-item" key={d.name}>
                    <span className="legend-dot" style={{ "--legend-color": STATUS_COLORS[d.name] }} aria-hidden="true" />
                    {d.name} · {d.value}
                  </span>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="panel panel-span-7" aria-labelledby="bar-title">
          <h3 id="bar-title">Applications by status</h3>
          <p className="panel-sub">Counts per stage of your pipeline.</p>
          {loading ? (
            <SkeletonBlock className="sk-line-lg" />
          ) : (
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barCategoryGap="28%">
                  <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="status" tick={{ fill: chartText, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: chartText, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => Math.round(v)}
                  />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: chartGrid, opacity: 0.35 }} />
                  <Bar dataKey="count" radius={[7, 7, 0, 0]} maxBarSize={44}>
                    {barData.map((d) => (
                      <Cell key={d.status} fill={STATUS_COLORS[d.status]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Recent + interviews */}
      <div className="dash-grid">
        <section className="panel panel-span-6" aria-labelledby="recent-title">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
            <div>
              <h3 id="recent-title">Recent applications</h3>
              <p className="panel-sub">Your latest additions.</p>
            </div>
            <Link to="/jobs" className="btn btn-ghost" style={{ fontSize: "0.85rem" }}>
              View all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {loading ? (
            <SkeletonBlock className="sk-row" />
          ) : recentFive.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              message="Add your first application and it will show up here."
              action={
                <Link to="/jobs/add" className="btn btn-primary">
                  <Plus size={16} aria-hidden="true" /> Add application
                </Link>
              }
            />
          ) : (
            <div className="mini-list">
              {recentFive.map((job) => (
                <div className="mini-row" key={job._id}>
                  <Avatar name={job.companyName} size="md" />
                  <div className="mini-row-main">
                    <p className="mini-row-title">{job.jobTitle}</p>
                    <p className="mini-row-sub">
                      {job.companyName}
                      {job.location ? ` · ${job.location}` : ""}
                    </p>
                  </div>
                  <div className="mini-row-date">
                    <p className="d1">{formatDate(job.applicationDate)}</p>
                    <p className="d2">Applied</p>
                  </div>
                  <StatusBadge status={job.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel panel-span-6" aria-labelledby="interviews-title">
          <h3 id="interviews-title">Upcoming interviews</h3>
          <p className="panel-sub">Interviews scheduled from today onwards.</p>
          {loading ? (
            <SkeletonBlock className="sk-row" />
          ) : upcomingInterviews.length === 0 ? (
            <div className="panel-empty">
              <CalendarDays size={28} aria-hidden="true" />
              <p>
                No upcoming interviews. When a job has a future interview
                date, it will appear here.
              </p>
            </div>
          ) : (
            <div className="mini-list">
              {upcomingInterviews.map((job) => {
                const p = dateParts(job.interviewDate);
                return (
                  <div className="mini-row" key={job._id}>
                    <Avatar name={job.companyName} size="md" />
                    <div className="mini-row-main">
                      <p className="mini-row-title">{job.jobTitle}</p>
                      <p className="mini-row-sub">{job.companyName}</p>
                    </div>
                    <div className="mini-row-date">
                      <p className="d1">{p.day} {p.month}</p>
                      <p className="d2">{p.weekday} · {p.full}</p>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
