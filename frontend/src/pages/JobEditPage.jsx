import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import api from "../api/axios";
import JobForm from "../components/JobForm";
import { useToast } from "../context/ToastContext";
import { errorMessage } from "../context/constants";

/** Edit application page (route: /jobs/:id/edit). */
const JobEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (!cancelled) setJob(res.data.job);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "Failed to load this application for editing."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    setSaving(true);
    setError("");
    try {
      const res = await api.put(`/jobs/${id}`, payload);
      toast.success("Application updated successfully.");
      navigate(`/jobs/${res.data.job._id}`);
    } catch (err) {
      setError(errorMessage(err, "Could not save your changes. Please try again."));
    } finally {
      setSaving(false);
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

  if (error && !job) {
    return (
      <div className="form-shell">
        <Link to="/jobs" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to applications
        </Link>
        <div className="error-message" role="alert">
          <AlertCircle size={17} aria-hidden="true" /> {error}
        </div>
      </div>
    );
  }

  return (
    <div className="form-shell">
      <Link to={`/jobs/${id}`} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Back to application
      </Link>
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit application</h1>
          <p className="page-subtitle">
            Update any details. Clearing an optional field will remove it.
          </p>
        </div>
      </div>

      {error && (
        <div className="error-message" role="alert">
          <AlertCircle size={17} aria-hidden="true" /> {error}
        </div>
      )}

      <JobForm
        initialData={job}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/jobs/${id}`)}
        loading={saving}
        submitLabel="Update Application"
      />
    </div>
  );
};

export default JobEditPage;
