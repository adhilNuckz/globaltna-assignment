import Link from "next/link";

export default function JobCard({ job }) {
  const statusClass =
    job.status === "Open"
      ? "open"
      : job.status === "In Progress"
      ? "in-progress"
      : "closed";

  return (
    <Link href={`/jobs/${job._id}`}>
      <div className="card">
        <h3>{job.title}</h3>
        <div className="meta">
          <span>{job.category || "Uncategorised"}</span>
          <span>{job.location || "Location not specified"}</span>
          <span className={`badge ${statusClass}`}>{job.status}</span>
        </div>
        <p>{job.description?.slice(0, 120)}...</p>
        {job.assignedTo && (
          <div className="assigned-info">
            Accepted by: {job.assignedTo.name}
          </div>
        )}
      </div>
    </Link>
  );
}
