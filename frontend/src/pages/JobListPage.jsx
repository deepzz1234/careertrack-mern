import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  X,
  Eye,
  Pencil,
  Trash2,
  MapPin,
  Briefcase,
  CalendarDays,
  AlertCircle,
  Inbox,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  STATUSES,
  JOB_TYPES,
  formatDate,
  errorMessage,
} from "../context/constants";
import Avatar from "../components/ui/Avatar";
import StatusBadge from "../components/ui/StatusBadge";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { EmptyState, TableRowSkeletons } from "../components/ui/Feedback";

const SORT_OPTIONS = [
  { value: "date-desc", label: "Date: newest first" },
  { value: "date-asc", label: "Date: oldest first" },
  { value: "company-asc", label: "Company: A to Z" },
  { value: "status-asc", label: "Status: A to Z" },
];

const sortJobs = (jobs, sort) => {
  const list = [...jobs];
  switch (sort) {
    case "date-asc":
      return list.sort(
        (a, b) => new Date(a.applicationDate || 0) - new Date(b.applicationDate || 0),
      );
    case "company-asc":
      return list.sort((a, b) => a.companyName.localeCompare(b.companyName));
    case "status-asc":
      return list.sort((a, b) => a.status.localeCompare(b.status));
    case "date-desc":
    default:
      return list.sort(
        (a, b) => new Date(b.applicationDate || 0) - new Date(a.applicationDate || 0),
      );
  }
};

/** Applications page: searchable, filterable, sortable table (desktop)
 *  that collapses to cards on mobile. */
const JobListPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sort, setSort] = useState("date-desc");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const params = {};
        if (statusFilter !== "All") params.status = statusFilter;
        if (search.trim()) params.search = search.trim();
        const res = await api.get("/jobs", { params });
        if (!cancelled) {
          setJobs(Array.isArray(res.data.jobs) ? res.data.jobs : []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "Failed to load applications."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [user, statusFilter, search]);

  const visibleJobs = useMemo(() => {
    const filtered =
      typeFilter === "All"
        ? jobs
        : jobs.filter((j) => (j.jobType || "Full-time") === typeFilter);
    return sortJobs(filtered, sort);
  }, [jobs, typeFilter, sort]);

  const hasActiveFilters =
    statusFilter !== "All" || typeFilter !== "All" || search.trim() !== "";

  const clearFilters = () => {
    setStatusFilter("All");
    setTypeFilter("All");
    setSearch("");
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/jobs/${pendingDelete._id}`);
      setJobs((prev) => prev.filter((j) => j._id !== pendingDelete._id));
      toast.success(
        `“${pendingDelete.jobTitle}” at ${pendingDelete.companyName} deleted.`,
      );
      setPendingDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete this application."));
    } finally {
      setDeleting(false);
    }
  };

  const actionsFor = (job) => (
    <>
      <button
        type="button"
        className="icon-btn"
        onClick={() => navigate(`/jobs/${job._id}`)}
        title="View details"
        aria-label={`View ${job.jobTitle} at ${job.companyName}`}
      >
        <Eye size={17} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={() => navigate(`/jobs/${job._id}/edit`)}
        title="Edit application"
        aria-label={`Edit ${job.jobTitle} at ${job.companyName}`}
      >
        <Pencil size={17} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-btn danger"
        onClick={() => setPendingDelete(job)}
        title="Delete application"
        aria-label={`Delete ${job.jobTitle} at ${job.companyName}`}
      >
        <Trash2 size={17} aria-hidden="true" />
      </button>
    </>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Applications</h1>
          <p className="page-subtitle">
            {loading
              ? "Loading your applications…"
              : `${jobs.length} application${jobs.length === 1 ? "" : "s"} tracked`}
            {hasActiveFilters && !loading ? ` · ${visibleJobs.length} shown` : ""}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate("/jobs/add")}
        >
          <Plus size={17} aria-hidden="true" /> Add Application
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          <AlertCircle size={17} aria-hidden="true" /> {error}
        </div>
      )}

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-box">
          <div className="input-wrap">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              className="input"
              placeholder="Search company or job title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search by company or job title"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <select
          className="select filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          className="select filter-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by job type"
        >
          <option value="All">All job types</option>
          {JOB_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select
          className="select sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort applications"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Desktop table */}
      <div className="table-card">
        <div className="table-scroll">
          <table className="jobs-table">
            <thead>
              <tr>
                <th scope="col">Company</th>
                <th scope="col">Role</th>
                <th scope="col">Location</th>
                <th scope="col">Applied</th>
                <th scope="col">Status</th>
                <th scope="col" style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableRowSkeletons rows={5} />
              ) : visibleJobs.length > 0 ? (
                visibleJobs.map((job) => (
                  <tr key={job._id}>
                    <td>
                      <div className="cell-company">
                        <Avatar name={job.companyName} size="md" />
                        <div style={{ minWidth: 0 }}>
                          <p className="c-name">{job.companyName}</p>
                          <p className="c-sub">{job.jobType || "Full-time"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="cell-title">{job.jobTitle}</td>
                    <td className="cell-muted">{job.location || "—"}</td>
                    <td className="cell-muted">{formatDate(job.applicationDate)}</td>
                    <td><StatusBadge status={job.status} /></td>
                    <td>
                      <div className="cell-actions">{actionsFor(job)}</div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ padding: 0 }}>
                    {hasActiveFilters ? (
                      <EmptyState
                        icon={Search}
                        title="No matching applications"
                        message="Try a different search term or clear the filters to see everything."
                        action={
                          <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                            <X size={16} aria-hidden="true" /> Clear filters
                          </button>
                        }
                      />
                    ) : (
                      <EmptyState
                        icon={Inbox}
                        title="No applications yet"
                        message="Start tracking your job search by adding your first application."
                        action={
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => navigate("/jobs/add")}
                          >
                            <Plus size={16} aria-hidden="true" /> Add your first application
                          </button>
                        }
                      />
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      {!loading && visibleJobs.length > 0 && (
        <div className="job-cards">
          {visibleJobs.map((job) => (
            <article className="job-card" key={job._id}>
              <div className="job-card-head">
                <Avatar name={job.companyName} size="lg" />
                <div className="grow">
                  <p className="mini-row-title">{job.jobTitle}</p>
                  <p className="mini-row-sub">{job.companyName}</p>
                </div>
                <StatusBadge status={job.status} />
              </div>
              <div className="job-card-meta">
                <span><MapPin size={14} aria-hidden="true" /> {job.location || "—"}</span>
                <span><Briefcase size={14} aria-hidden="true" /> {job.jobType || "Full-time"}</span>
                <span><CalendarDays size={14} aria-hidden="true" /> {formatDate(job.applicationDate)}</span>
              </div>
              <div className="job-card-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate(`/jobs/${job._id}`)}
                >
                  <Eye size={16} aria-hidden="true" /> View
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate(`/jobs/${job._id}/edit`)}
                >
                  <Pencil size={16} aria-hidden="true" /> Edit
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ color: "var(--danger)" }}
                  onClick={() => setPendingDelete(job)}
                >
                  <Trash2 size={16} aria-hidden="true" /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this application?"
        message={
          pendingDelete
            ? `“${pendingDelete.jobTitle}” at ${pendingDelete.companyName} will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete application"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

export default JobListPage;
