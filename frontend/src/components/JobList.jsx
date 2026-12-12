import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import JobForm from "./JobForm";
import { useAuth } from "../context/AuthContext";

const JobList = ({ addMode = false }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(addMode);
  const [editingJob, setEditingJob] = useState(null);

  useEffect(() => {
    const fetchJobs = async () => {
      if (!user) return;
      try {
        const params = {};
        if (statusFilter !== "All") params.status = statusFilter;
        if (searchQuery) params.search = searchQuery;
        const res = await api.get("/jobs", { params });
        setJobs(res.data.jobs || []);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load jobs");
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [user, statusFilter, searchQuery]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this job application?")) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete");
    }
  };

  const handleSave = async (job) => {
    try {
      if (editingJob) {
        const res = await api.put(`/jobs/${editingJob._id}`, job);
        setJobs((prev) => prev.map((j) => (j._id === res.data.job._id ? res.data.job : j)));
      } else {
        const res = await api.post("/jobs", job);
        setJobs((prev) => [res.data.job, ...prev]);
      }
      setEditingJob(null);
      setShowForm(false);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save job");
    }
  };

  const handleCancel = () => {
    setEditingJob(null);
    setShowForm(false);
  };

  return (
    <div className="job-list-page">
      <div className="page-header">
        <h1>Job Applications</h1>
        <div className="header-actions">
          <button className="btn-add" onClick={() => { setEditingJob(null); setShowForm(true); }}>
            Add Application
          </button>
          <div className="filter-bar">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">Status: All</option>
              <option value="Applied">Applied</option>
              <option value="Assessment">Assessment</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
              <option value="Withdrawn">Withdrawn</option>
            </select>
            <input
              type="text"
              placeholder="Search company or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading && <div className="loading">Loading applications...</div>}
      {error && <div className="error-message">{error}</div>}
      {jobs.length === 0 && !loading && (
        <div className="empty-state">
          <p>No job applications found.</p>
          {statusFilter !== "All" && <p>Try changing the status filter or add your first application.</p>}
        </div>
      )}

      <div className="jobs-grid">
        {jobs.map((job) => (
          <div key={job._id} className={`job-card ${job.status.toLowerCase()}`}>
            <div className="job-info">
              <div className="company-name">{job.companyName}</div>
              <div className="job-title">{job.jobTitle}</div>
              <div className="job-meta">
                <span>{job.location || "-"}</span>
                <span>{job.jobType || "Full-time"}</span>
              </div>
            </div>
            <div className="job-status-badge">{job.status}</div>
            <div className="job-actions">
              <button className="action-btn view" onClick={() => navigate(`/jobs/${job._id}`)}>View</button>
              <button className="action-btn edit" onClick={() => { setEditingJob(job); setShowForm(true); }}>Edit</button>
              <button className="action-btn delete" onClick={() => handleDelete(job._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="form-wrapper">
          <JobForm
            onSubmit={handleSave}
            submitLabel={editingJob ? "Update Application" : "Add Application"}
            initialData={editingJob}
          />
          <button className="btn-cancel" onClick={handleCancel}>Cancel</button>
        </div>
      )}
    </div>
  );
};

export default JobList;
