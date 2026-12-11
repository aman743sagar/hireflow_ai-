import { Router } from "express";
import mongoose from "mongoose";
const router = Router();
router.get("/", (req, res) => res.json({ ok: true, service: "HireFlow AI API", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
export default router;
