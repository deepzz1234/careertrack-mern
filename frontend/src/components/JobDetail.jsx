import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data.job);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load job");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchJob();
  }, [id]);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!job) return <div>No application found.</div>;

  const fmt = (d) => (d ? new Date(d).toLocaleDateString() : "—");

  return (
    <div className="detail-page">
      <div className="detail-header">
        <h1>{job.jobTitle}</h1>
        <span className={`status-badge ${job.status.toLowerCase()}`}>{job.status}</span>
      </div>
      <div className="detail-grid">
        <div><strong>Company:</strong> {job.companyName}</div>
        <div><strong>Location:</strong> {job.location || "—"}</div>
        <div><strong>Type:</strong> {job.jobType}</div>
        <div><strong>Salary:</strong> {job.salary || "—"}</div>
        <div><strong>Application Date:</strong> {fmt(job.applicationDate)}</div>
        <div><strong>Interview Date:</strong> {fmt(job.interviewDate)}</div>
        {job.jobLink && (
          <div>
            <strong>Link:</strong>{" "}
            <a href={job.jobLink} target="_blank" rel="noopener noreferrer">
              View posting
            </a>
          </div>
        )}
        <div className="full">
          <strong>Notes:</strong>
          <p>{job.notes || "No notes provided."}</p>
        </div>
      </div>
      <div className="detail-actions">
        <button className="btn-secondary" onClick={() => navigate("/jobs")}>
          Back to Jobs
        </button>
      </div>
    </div>
  );
};

export default JobDetail;
