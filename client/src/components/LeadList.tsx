import type { Lead, Status } from "../lib/types";
// One badge color per status
const badgeClass: Record<Status, string> = {
  New: "bg-blue-100 text-blue-800",
  "In Review": "bg-amber-100 text-amber-800",
  Quoted: "bg-purple-100 text-purple-800",
  Closed: "bg-slate-200 text-slate-700",
};

// Small colored pill showing a lead's status
export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass[status]}`}>
      {status}
    </span>
  );
}

// Display helpers
const formatBudget = (l: Lead) => `${l.budget.amount.toLocaleString()} ${l.budget.currency}`;
const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

// Shows the same leads twice: a table on desktop and cards on mobile
export default function LeadList({ leads, onSelect }: { leads: Lead[]; onSelect: (l: Lead) => void }) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200 md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Budget</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3">
                {/* Visually hidden header for the buttons column (screen readers only) */}
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((l) => (
              <tr key={l._id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{l.fullName}</div>
                  <div className="text-slate-500">{l.email}</div>
                </td>
                <td className="px-4 py-3 text-slate-700">{l.projectType}</td>
                <td className="px-4 py-3 text-slate-700">{formatBudget(l)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={l.status} />
                </td>
                <td className="px-4 py-3 text-slate-700">{formatDate(l.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  {/* Tell the dashboard which lead was chosen; it opens the drawer */}
                  <button
                    type="button"
                    onClick={() => onSelect(l)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    View<span className="sr-only"> {l.fullName}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards: shown only below 768px (md:hidden) */}
      <ul className="space-y-3 md:hidden">
        {leads.map((l) => (
          <li key={l._id} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-slate-900">{l.fullName}</p>
                <p className="text-sm text-slate-500">{l.email}</p>
              </div>
              <StatusBadge status={l.status} />
            </div>
            <p className="mt-2 text-sm text-slate-700">
              {l.projectType} · {formatBudget(l)}
            </p>
            <p className="text-xs text-slate-500">{formatDate(l.createdAt)}</p>
            <button
              type="button"
              onClick={() => onSelect(l)}
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              View details
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}