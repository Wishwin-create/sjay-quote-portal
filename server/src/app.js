// Node's built-in modules for working with file paths.
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
// Error handlers live in their own file so every error uses the same JSON shape.
import { notFound, errorHandler } from "./middleware/errorHandler.js";
// Each router groups related endpoints (public leads, auth, admin).
import leadRoutes from "./routes/lead.routes.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";

//rebuild it from import.meta.url. It is used below to locate the built client files
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set("trust proxy", 1);

//Global middleware: runs on every request, in this order


app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// ---- Routes ----
// Simple liveness check, handy for testing the proxy and for hosting health checks.
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Each router is mounted under a prefix: lead.routes' "/" becomes POST /api/leads,
// and admin.routes' "/leads" becomes GET /api/admin/leads.
app.use("/api/leads", leadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// ---- Production only: serve the built React app from the same server ----
if (process.env.NODE_ENV === "production") {
  const clientDist = path.resolve(__dirname, "../../client/dist");
  app.use(express.static(clientDist));
  app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// Runs only if no route above handled the request: JSON 404.
app.use(notFound);
// Express recognises an error handler by its four arguments. Any error passed
// to next(err) lands here and becomes a JSON 500.
app.use(errorHandler);

export default app;