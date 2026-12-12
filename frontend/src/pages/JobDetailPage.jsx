import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Building2,
  MapPin,
  Briefcase,
  Wallet,
  CalendarDays,
  CalendarClock,
  ExternalLink,
  StickyNote,
  AlertCircle,
} from "lucide-react";
import api from "../api/axios";
import { useToast } from "../context/ToastContext";
import { formatDate, errorMessage } from "../context/constants";
import Avatar from "../components/ui/Avatar";
import { STATUS_COLORS } from "../context/constants";
import StatusBadge from "../components/ui/StatusBadge";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/Feedback";

const MetaItem = ({ icon: Icon, children }) => (
  <span>
    <Icon size={16} aria-hidden="true" /> {children}
  </span>
);

const Field = ({ label, children, span2 }) => (
  <div className={`detail-field${span2 ? " span-2" : ""}`}>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);

/** Application detail page (route: /jobs/:id). */
const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (!cancelled) setJob(res.data.job);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "Failed to load this application."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/jobs/${id}`);
      toast.success("Application deleted.");
      navigate("/jobs");
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete this application."));
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen" role="status" aria-label="Loading application">
        <span className="loading-spinner" aria-hidden="true" />
        <span>Loading application…</span>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="detail-shell">
        <Link to="/jobs" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to applications
        </Link>
        {error ? (
          <div className="error-message" role="alert">
            <AlertCircle size={17} aria-hidden="true" /> {error}
          </div>
        ) : (
          <EmptyState
            title="Application not found"
            message="This application may have been deleted or the link is incorrect."
            action={
              <Link to="/jobs" className="btn btn-primary">
                <ArrowLeft size={16} aria-hidden="true" /> Back to applications
              </Link>
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="detail-shell">
      <Link to="/jobs" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Back to applications
      </Link>

      <div className="detail-hero">
        <div className="detail-hero-row">
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", minWidth: 0 }}>
            <Avatar name={job.companyName} tone={STATUS_COLORS[job.status]} size="lg" />
            <div style={{ minWidth: 0 }}>
              <h1>{job.jobTitle}</h1>
              <p className="hero-company">{job.companyName}</p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
            <StatusBadge status={job.status} />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(`/jobs/${job._id}/edit`)}
            >
              <Pencil size={16} aria-hidden="true" /> Edit
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 size={16} aria-hidden="true" /> Delete
            </button>
          </div>
        </div>
        <div className="detail-hero-meta">
          {job.location && <MetaItem icon={MapPin}>{job.location}</MetaItem>}
          <MetaItem icon={Briefcase}>{job.jobType || "Full-time"}</MetaItem>
          {job.salary && <MetaItem icon={Wallet}>{job.salary}</MetaItem>}
          <MetaItem icon={CalendarDays}>
            Applied {formatDate(job.applicationDate)}
          </MetaItem>
          {job.interviewDate && (
            <MetaItem icon={CalendarClock}>
              Interview · {formatDate(job.interviewDate)}
            </MetaItem>
          )}
        </div>
      </div>

      <dl className="detail-grid">
        <Field label="Company">
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <Building2 size={16} aria-hidden="true" /> {job.companyName}
          </span>
        </Field>
        <Field label="Job type">{job.jobType || "Full-time"}</Field>
        <Field label="Location">{job.location || "—"}</Field>
        <Field label="Salary">{job.salary || "—"}</Field>
        <Field label="Application date">{formatDate(job.applicationDate)}</Field>
        <Field label="Interview date">
          {job.interviewDate ? formatDate(job.interviewDate) : "Not scheduled"}
        </Field>
        <Field label="Job posting" span2>
          {job.jobLink ? (
            <a href={job.jobLink} target="_blank" rel="noopener noreferrer">
              View posting <ExternalLink size={14} aria-hidden="true" />
            </a>
          ) : (
            "—"
          )}
        </Field>
        <Field label="Notes" span2>
          {job.notes ? (
            job.notes
          ) : (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--text-2)" }}>
              <StickyNote size={16} aria-hidden="true" /> No notes added yet.
            </span>
          )}
        </Field>
      </dl>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this application?"
        message={`“${job.jobTitle}” at ${job.companyName} will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete application"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default JobDetailPage;
