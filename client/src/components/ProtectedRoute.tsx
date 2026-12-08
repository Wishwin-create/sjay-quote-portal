import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { api } from "../lib/api";

// Three states: still checking, logged in, or not logged in.
type SessionState = "loading" | "authed" | "anon";


// Wraps the admin pages. UI guard only: real security is the server's requireAuth
export default function ProtectedRoute() {
  const [session, setSession] = useState<SessionState>("loading");

  useEffect(() => {
    api("/auth/me")
      .then(() => setSession("authed"))
      .catch(() => setSession("anon"));
  }, []);
  // Show a message while waiting
  if (session === "loading") {
    return <p className="p-8 text-slate-600">Checking session...</p>;
  }
  // replace: the login page takes this page's spot in history, so Back doesn't loop.
  if (session === "anon") {
    return <Navigate to="/admin/login" replace />;
  }
  // Logged in: render the child route (the Dashboard) here.
  return <Outlet />;
}