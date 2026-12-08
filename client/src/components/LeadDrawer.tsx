import { useEffect, useState } from "react";
import { api, ApiError } from "../lib/api";
import { STATUSES, type Lead, type Status } from "../lib/types";
// What the dashboard passes in
interface Props {
  lead: Lead;
  onClose: () => void;
  onSaved: (lead: Lead) => void;
}

export default function LeadDrawer({ lead, onClose, onSaved }: Props) {
  // Local editing state: nothing is sent to the server until Save is clicked
  const [status, setStatus] = useState<Status>(lead.status);
  const [notes, setNotes] = useState(lead.internalNotes);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Send only the editable fields to the server
  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await api<{ data: Lead }>(`/admin/leads/${lead._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, internalNotes: notes }),
      });
      onSaved(res.data);
      setMessage({ type: "ok", text: "Changes saved." });
    } catch (err) {
      setMessage({ type: "error", text: err instanceof ApiError ? err.message : "Could not save changes." });
    } finally {
      setSaving(false);
    }
  };

  // Save stays disabled until something actually changes
  const unchanged = status === lead.status && notes === lead.internalNotes;

  return (
    <div className="fixed inset-0 z-10 flex justify-end bg-slate-900/40" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl"
      >
        {/* Title and close button */}
        <div className="flex items-start justify-between gap-3">
          <h2 id="drawer-title" className="text-xl font-semibold text-slate-900">
            {lead.fullName}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>
   
        {/* Read-only details of the lead (a description list) */}
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="text-slate-900">{lead.email}</dd>
          </div>
          {lead.phone && (
            <div>
              <dt className="text-slate-500">Phone</dt>
              <dd className="text-slate-900">{lead.phone}</dd>
            </div>
          )}
          <div>
            <dt className="text-slate-500">Project type</dt>
            <dd className="text-slate-900">{lead.projectType}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Estimated budget</dt>
            <dd className="text-slate-900">
              {lead.budget.amount.toLocaleString()} {lead.budget.currency}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Description</dt>
            <dd className="whitespace-pre-wrap text-slate-900">{lead.description}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Received</dt>
            <dd className="text-slate-900">{new Date(lead.createdAt).toLocaleString()}</dd>
          </div>
        </dl>
        {/* Editable part: status and internal notes */}
        <div className="mt-6 space-y-4 border-t border-slate-200 pt-6">
          <div>
            <label htmlFor="lead-status" className="block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="lead-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              {/* Options come from the shared STATUSES list */}
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lead-notes" className="block text-sm font-medium text-slate-700">
              Internal follow-up notes
            </label>
            <textarea
              id="lead-notes"
              rows={5}
              maxLength={2000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
           
          {/* Success or error message: "alert" is announced at once, "status" politely */} 
          {message && (
            <p
              role={message.type === "error" ? "alert" : "status"}
              className={`rounded-lg p-3 text-sm ${
                message.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
              }`}
            >
              {message.text}
            </p>
          )}
          {/* Disabled while saving or when nothing has changed */}
          <button
            type="button"
            onClick={save}
            disabled={saving || unchanged}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </aside>
    </div>
  );
}