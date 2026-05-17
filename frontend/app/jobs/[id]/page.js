"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../context/AuthContext";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, token } = useAuth();
  const [job, setJob] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchJob() {
      try {
        const res = await fetch(`${API}/api/jobs/${id}`);
        if (!res.ok) {
          if (res.status === 404) setError("Job not found");
          else setError("Failed to load job");
          return;
        }
        const data = await res.json();
        setJob(data);
        setStatus(data.status);
      } catch {
        setError("Network error");
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [id]);

  async function handleStatusChange(e) {
    const newStatus = e.target.value;
    setStatus(newStatus);
    try {
      const res = await fetch(`${API}/api/jobs/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.message || "Failed to update status");
        setStatus(job.status);
        return;
      }
      const updated = await res.json();
      setJob(updated);
    } catch {
      alert("Network error");
      setStatus(job.status);
    }
  }

  async function handleAccept() {
    try {
      const res = await fetch(`${API}/api/jobs/${id}/accept`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.message || "Failed to accept job");
        return;
      }
      const updated = await res.json();
      setJob(updated);
      setStatus(updated.status);
    } catch {
      alert("Network error");
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this job?")) return;
    try {
      const res = await fetch(`${API}/api/jobs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        alert("Failed to delete job");
        return;
      }
      router.push("/");
    } catch {
      alert("Network error");
    }
  }

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (error) return <div className="container"><p>{error}</p></div>;
  if (!job) return null;

  const statusClass =
    job.status === "Open"
      ? "open"
      : job.status === "In Progress"
      ? "in-progress"
      : "closed";

  const isOwner = user && job.createdBy?._id === user.id;
  const isProvider = user?.role === "provider";
  const isAdmin = user?.role === "admin";
  const canAccept = isProvider && job.status === "Open" && !job.assignedTo;

  return (
    <div className="container">
      <Link href="/" className="back-link">&larr; Back to all requests</Link>

      <div className="card">
        <div className="detail-header">
          <h2>{job.title}</h2>
          <span className={`badge ${statusClass}`}>{job.status}</span>
        </div>

        <div className="detail-field">
          <label>Description</label>
          <p>{job.description}</p>
        </div>

        <div className="detail-field">
          <label>Category</label>
          <p>{job.category || "N/A"}</p>
        </div>

        <div className="detail-field">
          <label>Location</label>
          <p>{job.location || "N/A"}</p>
        </div>

        <div className="detail-field">
          <label>Contact Name</label>
          <p>{job.contactName || "N/A"}</p>
        </div>

        <div className="detail-field">
          <label>Contact Email</label>
          <p>{job.contactEmail || "N/A"}</p>
        </div>

        <div className="detail-field">
          <label>Created</label>
          <p>{new Date(job.createdAt).toLocaleDateString()}</p>
        </div>

        {job.assignedTo && (
          <div className="detail-field">
            <label>Accepted By</label>
            <p>{job.assignedTo.name} ({job.assignedTo.email})</p>
          </div>
        )}

        <div className="detail-actions">
          {(isOwner || isAdmin) && (
            <>
              <label>Change status:</label>
              <select value={status} onChange={handleStatusChange}>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Closed">Closed</option>
              </select>
            </>
          )}

          {canAccept && (
            <button className="btn btn-primary" onClick={handleAccept}>
              Accept Job
            </button>
          )}

          {(isOwner || isAdmin) && (
            <button className="btn btn-danger" onClick={handleDelete}>
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
