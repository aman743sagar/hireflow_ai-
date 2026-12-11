import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDatabase } from "./src/config/database.js";
import { errorHandler, notFoundHandler } from "./src/middleware/error-handler.js";
import healthRoutes from "./src/routes/health.routes.js";
import jobRoutes from "./src/routes/jobs.routes.js";
import candidateRoutes from "./src/routes/candidates.routes.js";
import actionRoutes from "./src/routes/actions.routes.js";
import policyRoutes from "./src/routes/policy.routes.js";
import assistantRoutes from "./src/routes/assistant.routes.js";
import seedRoutes from "./src/routes/seed.routes.js";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/health", healthRoutes);
app.use("/api", jobRoutes);
app.use("/api", candidateRoutes);
app.use("/api", actionRoutes);
app.use("/api/policy", policyRoutes);
app.use("/api", assistantRoutes);
app.use("/api", seedRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 8080;
connectDatabase()
  .then(() => app.listen(PORT, () => console.log(`HireFlow API running on http://localhost:${PORT}`)))
  .catch(error => { console.error("MongoDB connection failed:", error.message); process.exit(1); });
