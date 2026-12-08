import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import type { Lead, LeadsResponse, ProjectType, Status } from "../lib/types";
import FilterBar from "../components/FilterBar";
import LeadList from "../components/LeadList";
import LeadDrawer from "../components/LeadDrawer";

export default function Dashboard() {
  const navigate = useNavigate();
 
  // Filters: what the admin typed or picked ("" means All)
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<Status | "">("");
  const [projectType, setProjectType] = useState<ProjectType | "">("");
  const [page, setPage] = useState(1);

  //Data and UI state
  const [result, setResult] = useState<LeadsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Lead | null>(null);

  //Wait 300ms after the last keystroke before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  // Load leads whenever a filter or the page changes
  useEffect(() => {
  // Ignore responses from outdated requests so a slow old response can't overwrite newer results.
    let cancelled = false;
  
  // Build the query string, skipping empty filters
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (status) params.set("status", status);
    if (projectType) params.set("projectType", projectType);
    params.set("page", String(page));

    setLoading(true);
    api<LeadsResponse>(`/admin/leads?${params.toString()}`)
      .then((r) => {
        if (cancelled) return;
        setResult(r);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          navigate("/admin/login", { replace: true });
        } else {
          setError("Could not load leads. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true; // filters changed before this request finished
    };
  }, [debouncedSearch, status, projectType, page, navigate]);

  // Clear the cookie on the server, then go to login
  const logout = async () => {
    await api("/auth/logout", { method: "POST" });
    navigate("/admin/login", { replace: true });
  };
  //put the updated lead into the list without refetching
  const handleSaved = (updated: Lead) => {
    setResult((r) => r && { ...r, data: r.data.map((l) => (l._id === updated._id ? updated : l)) });
    setSelected(updated);
  };
  // Safe defaults while the first response is loading
  const leads = result?.data ?? [];
  const meta = result?.meta;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Leads dashboard</h1>
            {meta && (
              <p className="text-sm text-slate-500">
                {meta.total} {meta.total === 1 ? "lead" : "leads"}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Log out
          </button>
        </header>

        <FilterBar
          search={search}
          status={status}
          projectType={projectType}
          onSearch={setSearch}
          onStatus={(v) => {
            setStatus(v);
            setPage(1);
          }}
          onProjectType={(v) => {
            setProjectType(v);
            setPage(1);
          }}
        />

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading && !result ? (
          <p className="text-slate-600">Loading leads...</p>
        ) : leads.length === 0 ? (
          <p className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-sm ring-1 ring-slate-200">
            No leads match your filters.
          </p>
        ) : (
          <div className={loading ? "opacity-60" : undefined}>
            <LeadList leads={leads} onSelect={setSelected} />
          </div>
        )}

        {meta && meta.pages > 1 && (
          <nav aria-label="Pagination" className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-slate-600">
              Page {meta.page} of {meta.pages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= meta.pages}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Next
            </button>
          </nav>
        )}
      </div>

      {selected && (
        <LeadDrawer key={selected._id} lead={selected} onClose={() => setSelected(null)} onSaved={handleSaved} />
      )}
    </main>
  );
}