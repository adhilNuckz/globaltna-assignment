"use client";

import { useState, useEffect } from "react";
import JobCard from "../components/JobCard";
import FilterBar from "../components/FilterBar";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function HomePage() {
  const [jobs, setJobs] = useState([]);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchJobs() {
      setLoading(true);
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      if (status) params.set("status", status);

      const res = await fetch(`${API}/api/jobs?${params.toString()}`);
      const data = await res.json();
      setJobs(data);
      setLoading(false);
    }
    fetchJobs();
  }, [category, status]);

  return (
    <div className="container">
      <div className="page-header">
        <h1>Service Requests</h1>
      </div>

      <FilterBar
        category={category}
        status={status}
        onCategoryChange={setCategory}
        onStatusChange={setStatus}
      />

      {loading ? (
        <p>Loading...</p>
      ) : jobs.length === 0 ? (
        <p>No job requests found.</p>
      ) : (
        jobs.map((job) => <JobCard key={job._id} job={job} />)
      )}
    </div>
  );
}
