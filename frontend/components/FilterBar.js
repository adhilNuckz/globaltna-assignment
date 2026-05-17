export default function FilterBar({ category, status, onCategoryChange, onStatusChange }) {
  return (
    <div className="filter-bar">
      <label>Category</label>
      <select value={category} onChange={(e) => onCategoryChange(e.target.value)}>
        <option value="">All</option>
        <option value="Plumbing">Plumbing</option>
        <option value="Electrical">Electrical</option>
        <option value="Painting">Painting</option>
        <option value="Joinery">Joinery</option>
      </select>

      <label>Status</label>
      <select value={status} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="">All</option>
        <option value="Open">Open</option>
        <option value="In Progress">In Progress</option>
        <option value="Closed">Closed</option>
      </select>
    </div>
  );
}
