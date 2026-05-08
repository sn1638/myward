import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import "./utils/loadEnv.js";
import { connectMongo } from "./utils/ConnectDb.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import authorityRoutes from "./routes/authorityRoutes.js";
import problemRoutes from "./routes/problemRoutes.js";
import cookieParser from "cookie-parser";

const app = express();

// Core middleware
const allowedOrigins = [
  process.env.FRONTEND_URL?.replace(/\/$/, ""),
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      // allow no origin (mobile apps, curl) and allowed origins
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(cookieParser());
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// Health route
app.get("/", (_req, res) => {
  res.json({ success: true, service: "myward-backend is running" });
});

// Placeholder for API routes
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/authority", authorityRoutes);
app.use("/problems", problemRoutes);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[error]", err);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Server error" });
});

// Boot server after DB connects
const port = process.env.PORT || 3000;
connectMongo()
  .then(() => {
    app.listen(port, () => {
      console.log(`server listening on http://localhost:${port}`);
    });
  })
  .catch((e) => {
    console.error("Failed to connect to MongoDB:", e);
    process.exit(1);
  });

export default app;
