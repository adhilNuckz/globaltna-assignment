"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function AdminPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [tab, setTab] = useState("users");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "admin") {
      router.push("/login");
      return;
    }
    fetchData();
  }, [user, loading]);

  async function fetchData() {
    setFetching(true);
    try {
      const [usersRes, jobsRes] = await Promise.all([
        fetch(`${API}/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/api/admin/jobs`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (usersRes.ok) setUsers(await usersRes.json());
      if (jobsRes.ok) setJobs(await jobsRes.json());
    } catch {
      alert("Failed to fetch admin data");
    } finally {
      setFetching(false);
    }
  }

  async function deleteUser(id) {
    if (!confirm("Delete this user?")) return;
    const res = await fetch(`${API}/api/admin/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setUsers(users.filter((u) => u._id !== id));
  }

  async function deleteJob(id) {
    if (!confirm("Delete this job?")) return;
    const res = await fetch(`${API}/api/admin/jobs/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setJobs(jobs.filter((j) => j._id !== id));
  }

  if (loading || !user) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <div className="nav">
        <h1>Admin Panel</h1>
        <Link href="/">Back to Board</Link>
      </div>

      <div className="admin-tabs">
        <button className={`btn ${tab === "users" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("users")}>
          Users ({users.length})
        </button>
        <button className={`btn ${tab === "jobs" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("jobs")}>
          Jobs ({jobs.length})
        </button>
      </div>

      {fetching ? (
        <p>Loading...</p>
      ) : tab === "users" ? (
        <div>
          {users.map((u) => (
            <div key={u._id} className="card admin-row">
              <div>
                <strong>{u.name}</strong> ({u.role})<br />
                <span className="meta">{u.email}</span>
              </div>
              <button className="btn btn-danger" onClick={() => deleteUser(u._id)}>Delete</button>
            </div>
          ))}
          {users.length === 0 && <p>No users found.</p>}
        </div>
      ) : (
        <div>
          {jobs.map((j) => (
            <div key={j._id} className="card admin-row">
              <div>
                <strong>{j.title}</strong><br />
                <span className="meta">
                  Status: {j.status} | By: {j.createdBy?.name || "Unknown"} | Assigned: {j.assignedTo?.name || "Unassigned"}
                </span>
              </div>
              <button className="btn btn-danger" onClick={() => deleteJob(j._id)}>Delete</button>
            </div>
          ))}
          {jobs.length === 0 && <p>No jobs found.</p>}
        </div>
      )}
    </div>
  );
}
