import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus2, AlertCircle } from "lucide-react";
import api from "../api/axios";
import JobForm from "../components/JobForm";
import { useToast } from "../context/ToastContext";
import { errorMessage } from "../context/constants";

/** Dedicated "Add Application" page (route: /jobs/add). */
const JobAdd = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const handleSubmit = async (payload) => {
    setSaving(true);
    setFormError("");
    try {
      const res = await api.post("/jobs", payload);
      toast.success("Application added successfully.");
      navigate(`/jobs/${res.data.job._id}`);
    } catch (err) {
      setFormError(errorMessage(err, "Could not save this application. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="form-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Add a new application</h1>
          <p className="page-subtitle">
            Capture the role, your progress, and any interview dates in one place.
          </p>
        </div>
        <span className="stat-icon" style={{ "--stat-color": "#6366f1" }} aria-hidden="true">
          <FilePlus2 size={20} />
        </span>
      </div>

      {formError && (
        <div className="error-message" role="alert">
          <AlertCircle size={17} aria-hidden="true" /> {formError}
        </div>
      )}

      <JobForm
        onSubmit={handleSubmit}
        onCancel={() => navigate("/jobs")}
        loading={saving}
        submitLabel="Save Application"
      />
    </div>
  );
};

export default JobAdd;
