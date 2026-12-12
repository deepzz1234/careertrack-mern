import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import JobForm from "./JobForm";

const JobEdit = () => {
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
    fetchJob();
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      await api.put(`/jobs/${id}`, data);
      navigate(`/jobs/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update job");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!job) return <div>No application found.</div>;

  return (
    <div>
      <h1>Edit Application</h1>
      <JobForm
        initialData={job}
        onSubmit={handleSubmit}
        submitLabel="Update Application"
      />
    </div>
  );
};

export default JobEdit;
