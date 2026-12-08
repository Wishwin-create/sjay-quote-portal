import { PROJECT_TYPES, STATUSES, type ProjectType, type Status } from "../lib/types";

// Values and change handlers come from the dashboard
interface Props {
  search: string;
  status: Status | "";
  projectType: ProjectType | ""; 
  onSearch: (v: string) => void;
  onStatus: (v: Status | "") => void;
  onProjectType: (v: ProjectType | "") => void;
}

// Shared Tailwind styles for all three controls
const controlClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200";

export default function FilterBar({ search, status, projectType, onSearch, onStatus, onProjectType }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div>
        {/* sr-only: hidden visually, still read by screen readers */}
        <label htmlFor="search" className="sr-only">
          Search by name or email
        </label>
        <input
          id="search"
          type="search"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className={`${controlClass} w-full`}
        />
      </div>
      <div>
        <label htmlFor="statusFilter" className="sr-only">
          Filter by status
        </label>
        <select
          id="statusFilter"
          value={status}
          onChange={(e) => onStatus(e.target.value as Status | "")}
          className={`${controlClass} w-full`}
        >
          <option value="">All statuses</option>
          {/* Options come from the shared STATUSES list */}
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="typeFilter" className="sr-only">
          Filter by project type
        </label>
        <select
          id="typeFilter"
          value={projectType}
          onChange={(e) => onProjectType(e.target.value as ProjectType | "")}
          className={`${controlClass} w-full`}
        >
          <option value="">All project types</option>
          {/* Options come from the shared PROJECT_TYPES list */}
          {PROJECT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}