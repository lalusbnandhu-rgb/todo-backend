import express, { Application, Request, Response } from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import todoRoutes from "./routes/todo";
import authRouter from "./routes/auth";

dotenv.config();

// ✅ FIX: Validate JWT_SECRET at startup
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("CRITICAL: JWT_SECRET is not set in .env file");
  process.exit(1);
}

const app: Application = express();
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || "";
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

// ✅ FIX: Secure CORS configuration (issue #3)
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// ✅ FIX: Add security headers (issue #21)
app.use(helmet());

// ✅ FIX: Add rate limiting for auth routes (issue #20)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login/register attempts, try again later'
});

// Middleware
app.use(express.json());

// Routes
app.use("/api/todos", todoRoutes);

// Health check
app.get("/", (req: Request, res: Response) => {
  res.json({ status: "OK", message: "Todo API running" });
});

// ✅ FIX: Apply rate limiting to auth routes (issue #20)
app.use("/api/auth", authLimiter, authRouter);

// Connect to Mongo and start server
if (!MONGODB_URI) {
  console.error("CRITICAL: MONGODB_URI is not set in .env file");
  process.exit(1);
}

// ✅ FIX: Configure database connection pool (issue #22)
mongoose
  .connect(MONGODB_URI, {
    maxPoolSize: 10,
    minPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
  })
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err: unknown) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });