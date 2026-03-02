import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { initSupabase } from "./lib/supabase";

// Import routes
import authRoutes from "./routes/auth";
import profileRoutes from "./routes/profiles";
import jobRoutes from "./routes/jobs";
import proposalRoutes from "./routes/proposals";
import messageRoutes from "./routes/messages";
import notificationRoutes from "./routes/notifications";

const app: Express = express();

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security: Helmet for HTTP headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || ["http://localhost:3000", "http://localhost:8081"],
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: "Too many requests, please try again later",
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 requests per window for auth endpoints
  message: "Too many attempts, please try again later",
});

app.use(limiter);

// ============================================================================
// ROUTES
// ============================================================================

// Health check
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Routes with version prefix
const apiPrefix = "/api/v1";

// Auth endpoints (with stricter rate limiting)
app.use(`${apiPrefix}/auth`, authLimiter, authRoutes);

// Marketplace endpoints
app.use(`${apiPrefix}/profiles`, profileRoutes);
app.use(`${apiPrefix}/jobs`, jobRoutes);
app.use(`${apiPrefix}/proposals`, proposalRoutes);
app.use(`${apiPrefix}/messages`, messageRoutes);
app.use(`${apiPrefix}/notifications`, notificationRoutes);

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Not found",
    path: req.path,
    method: req.method,
  });
});

// Global error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("Unhandled error:", err);

  // Supabase errors
  if (err.code === "PGRST116") {
    return res.status(404).json({ error: "Resource not found" });
  }

  if (err.code === "23505") {
    return res.status(409).json({ error: "Resource already exists" });
  }

  // Default error response
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// ============================================================================
// INITIALIZATION
// ============================================================================

const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    // Initialize Supabase
    initSupabase();
    console.log("✓ Supabase initialized");

    // Start server
    app.listen(PORT, () => {
      console.log(`✓ Server running on port ${PORT}`);
      console.log(`✓ API available at http://localhost:${PORT}/api/v1`);
      console.log(`✓ Health check at http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

export default app;
