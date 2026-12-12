import { useState } from "react";
import {
  Building2,
  Briefcase,
  TrendingUp,
  CalendarClock,
  StickyNote,
  AlertCircle,
  Loader2,
  Save,
  X,
} from "lucide-react";
import { STATUSES, JOB_TYPES } from "../context/constants";

const toDateInput = (value) =>
  value ? new Date(value).toISOString().split("T")[0] : "";

const EMPTY_FORM = {
  companyName: "",
  jobTitle: "",
  location: "",
  jobType: "Full-time",
  salary: "",
  applicationDate: "",
  status: "Applied",
  jobLink: "",
  interviewDate: "",
  notes: "",
};

const fromJob = (job) =>
  job
    ? {
        companyName: job.companyName || "",
        jobTitle: job.jobTitle || "",
        location: job.location || "",
        jobType: job.jobType || "Full-time",
        salary: job.salary || "",
        applicationDate: toDateInput(job.applicationDate),
        status: job.status || "Applied",
        jobLink: job.jobLink || "",
        interviewDate: toDateInput(job.interviewDate),
        notes: job.notes || "",
      }
    : { ...EMPTY_FORM };

const isValidHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Shared create/edit form.
 * `onSubmit(payload)` receives ONLY the 10 editable fields. Optional
 * fields are sent as explicit empty strings ("" / null for the date) so
 * clearing a field while editing actually clears it on the server.
 */
const JobForm = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  submitLabel = "Save Application",
}) => {
  const [form, setForm] = useState(() => fromJob(initialData));
  const [errors, setErrors] = useState({});

  const set = (name) => (e) => {
    const { value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = () => {
    const next = {};
    if (!form.companyName.trim())
      next.companyName = "Company name is required.";
    else if (form.companyName.trim().length > 100)
      next.companyName = "Company name must be 100 characters or fewer.";

    if (!form.jobTitle.trim())
      next.jobTitle = "Job title is required.";
    else if (form.jobTitle.trim().length > 100)
      next.jobTitle = "Job title must be 100 characters or fewer.";

    if (!form.applicationDate)
      next.applicationDate = "Application date is required.";

    if (form.jobLink.trim() && !isValidHttpUrl(form.jobLink.trim()))
      next.jobLink = "Enter a valid URL starting with http:// or https://.";

    if (form.location.trim().length > 100)
      next.location = "Location must be 100 characters or fewer.";

    if (form.salary.trim().length > 50)
      next.salary = "Salary must be 50 characters or fewer.";

    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      companyName: form.companyName.trim(),
      jobTitle: form.jobTitle.trim(),
      location: form.location.trim(),
      jobType: form.jobType,
      salary: form.salary.trim(),
      applicationDate: form.applicationDate,
      status: form.status,
      jobLink: form.jobLink.trim(),
      // null (not "") so clearing the date persists on the server
      interviewDate: form.interviewDate || null,
      notes: form.notes.trim(),
    });
  };

  const fieldError = (name) =>
    errors[name] ? (
      <span className="field-error" role="alert">
        <AlertCircle size={14} aria-hidden="true" /> {errors[name]}
      </span>
    ) : null;

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Company & position */}
      <section className="form-section" aria-labelledby="sec-company">
        <div className="form-section-head">
          <span className="form-section-icon"><Building2 size={20} aria-hidden="true" /></span>
          <div>
            <h2 id="sec-company">Company &amp; position</h2>
            <p>Who you applied to and the role itself.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="companyName">
              Company name<span className="required" aria-hidden="true">*</span>
            </label>
            <input
              id="companyName" className={`input${errors.companyName ? " has-error" : ""}`}
              value={form.companyName} onChange={set("companyName")}
              placeholder="e.g. Acme Technologies" maxLength={100} required
              aria-invalid={Boolean(errors.companyName)}
            />
            {fieldError("companyName")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="jobTitle">
              Job title<span className="required" aria-hidden="true">*</span>
            </label>
            <input
              id="jobTitle" className={`input${errors.jobTitle ? " has-error" : ""}`}
              value={form.jobTitle} onChange={set("jobTitle")}
              placeholder="e.g. Frontend Developer" maxLength={100} required
              aria-invalid={Boolean(errors.jobTitle)}
            />
            {fieldError("jobTitle")}
          </div>
          <div className="field span-2">
            <label className="field-label" htmlFor="jobLink">Job posting link</label>
            <input
              id="jobLink" type="url" className={`input${errors.jobLink ? " has-error" : ""}`}
              value={form.jobLink} onChange={set("jobLink")}
              placeholder="https://company.com/careers/frontend-developer" maxLength={2048}
              aria-invalid={Boolean(errors.jobLink)}
            />
            {fieldError("jobLink")}
            <span className="field-hint">Optional — paste the original listing URL.</span>
          </div>
        </div>
      </section>

      {/* Employment details */}
      <section className="form-section" aria-labelledby="sec-employment">
        <div className="form-section-head">
          <span className="form-section-icon"><Briefcase size={20} aria-hidden="true" /></span>
          <div>
            <h2 id="sec-employment">Employment details</h2>
            <p>Where, how, and what it pays.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="location">Location</label>
            <input
              id="location" className={`input${errors.location ? " has-error" : ""}`}
              value={form.location} onChange={set("location")}
              placeholder="e.g. Bengaluru, India (Remote)" maxLength={100}
              aria-invalid={Boolean(errors.location)}
            />
            {fieldError("location")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="jobType">Job type</label>
            <select id="jobType" className="select" value={form.jobType} onChange={set("jobType")}>
              {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="field span-2">
            <label className="field-label" htmlFor="salary">Salary</label>
            <input
              id="salary" className={`input${errors.salary ? " has-error" : ""}`}
              value={form.salary} onChange={set("salary")}
              placeholder="e.g. ₹6–8 LPA, $80k–$100k" maxLength={50}
              aria-invalid={Boolean(errors.salary)}
            />
            {fieldError("salary")}
          </div>
        </div>
      </section>

      {/* Application progress */}
      <section className="form-section" aria-labelledby="sec-progress">
        <div className="form-section-head">
          <span className="form-section-icon"><TrendingUp size={20} aria-hidden="true" /></span>
          <div>
            <h2 id="sec-progress">Application progress</h2>
            <p>When you applied and where it stands.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="applicationDate">
              Application date<span className="required" aria-hidden="true">*</span>
            </label>
            <input
              id="applicationDate" type="date" className={`input${errors.applicationDate ? " has-error" : ""}`}
              value={form.applicationDate} onChange={set("applicationDate")} required
              aria-invalid={Boolean(errors.applicationDate)}
            />
            {fieldError("applicationDate")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="status">Status</label>
            <select id="status" className="select" value={form.status} onChange={set("status")}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </section>

      {/* Interview information */}
      <section className="form-section" aria-labelledby="sec-interview">
        <div className="form-section-head">
          <span className="form-section-icon"><CalendarClock size={20} aria-hidden="true" /></span>
          <div>
            <h2 id="sec-interview">Interview information</h2>
            <p>Only needed once you reach the interview stage.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field span-2">
            <label className="field-label" htmlFor="interviewDate">Interview date</label>
            <input
              id="interviewDate" type="date" className="input"
              value={form.interviewDate} onChange={set("interviewDate")}
            />
            <span className="field-hint">Leave empty if no interview is scheduled. Clearing this removes a saved date.</span>
          </div>
        </div>
      </section>

      {/* Additional notes */}
      <section className="form-section" aria-labelledby="sec-notes">
        <div className="form-section-head">
          <span className="form-section-icon"><StickyNote size={20} aria-hidden="true" /></span>
          <div>
            <h2 id="sec-notes">Additional notes</h2>
            <p>Referrals, recruiter details, follow-up reminders…</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field span-2">
            <label className="field-label" htmlFor="notes">Notes</label>
            <textarea
              id="notes" className="textarea" rows={4}
              value={form.notes} onChange={set("notes")}
              placeholder="Anything worth remembering about this application…" maxLength={2000}
            />
            <span className="field-hint">{form.notes.length}/2000 characters</span>
          </div>
        </div>
      </section>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            <X size={17} aria-hidden="true" /> Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <><Loader2 size={17} aria-hidden="true" className="spinner-inline" /> Saving…</>
          ) : (
            <><Save size={17} aria-hidden="true" /> {submitLabel}</>
          )}
        </button>
      </div>
    </form>
  );
};

export default JobForm;
