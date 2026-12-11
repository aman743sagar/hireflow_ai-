import express from "express";
import { asyncHandler } from "../utils/async-handler.js";
import { askAssistant } from "../controller/assistant.controller.js";

const router = express.Router();

// AI Assistant
router.post("/assistant", asyncHandler(askAssistant));

export default router;
