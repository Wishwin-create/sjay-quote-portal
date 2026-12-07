import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { api } from "../lib/api";

type SessionState = "loading" | "authed" | "anon";

export default function ProtectedRoute() {
  const [session, setSession] = useState<SessionState>("loading");

  useEffect(() => {
    api("/auth/me")
      .then(() => setSession("authed"))
      .catch(() => setSession("anon"));
  }, []);

  if (session === "loading") {
    return <p className="p-8 text-slate-600">Checking session...</p>;
  }
  if (session === "anon") {
    return <Navigate to="/admin/login" replace />;
  }
  return <Outlet />;
}