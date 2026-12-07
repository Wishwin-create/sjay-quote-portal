import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

export default function Dashboard() {
  const navigate = useNavigate();

  const logout = async () => {
    await api("/auth/logout", { method: "POST" });
    navigate("/admin/login", { replace: true });
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Leads dashboard</h1>
        <button
          type="button"
          onClick={logout}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Log out
        </button>
      </div>
    </main>
  );
}