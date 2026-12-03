import { chat } from "../controllers/chat.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import express from "express";


const router = express.Router();

router.post("/", requireAuth, chat);

export default router;
