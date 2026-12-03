import { chat } from "../controllers/chat.controller.js";
import { devAuth } from "../middlewares/devAuth.middleware.js";
import express from "express";


const router = express.Router();

router.post("/", devAuth, chat);

export default router;
