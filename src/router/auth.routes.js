import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { getSessionToken, requireAuth, sessionCookie } from "../middlewares/auth.middleware.js";
import { createSession, publicUser, register, revokeSession, verifyLogin } from "../services/auth.service.js";
import { asyncHandler } from "../util/asyncHandler.js";

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || process.env.AUTH_COOKIE_SECURE === "true",
    sameSite: "strict",
    path: "/api",
});

async function startSession(req, res, user, status) {
    const { token, maxAge } = await createSession(user);
    const previous = getSessionToken(req);
    try {
        if (previous) await revokeSession(previous);
    } catch (error) {
        await revokeSession(token);
        throw error;
    }
    const native = req.get("x-finagent-client") === "native" && !req.get("origin");
    if (!native) res.cookie(sessionCookie, token, { ...cookieOptions(), maxAge });
    return res.status(status).json({ success: true, data: { user: publicUser(user), ...(native ? { token } : {}) } });
}

export function createAuthRouter() {
    const router = Router();
    const limit = (maximum) => rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: maximum,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { success: false, message: "Too many attempts. Try again later." },
    });

    router.use((req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
    router.post("/register", limit(8), asyncHandler(async (req, res) => startSession(req, res, await register(req.body), 201)));
    router.post("/login", limit(20), asyncHandler(async (req, res) => startSession(req, res, await verifyLogin(req.body), 200)));
    router.get("/me", requireAuth, (req, res) => res.json({ success: true, data: publicUser(req.user) }));
    router.post("/logout", asyncHandler(async (req, res) => {
        await revokeSession(getSessionToken(req));
        res.clearCookie(sessionCookie, cookieOptions());
        return res.json({ success: true, data: null });
    }));
    return router;
}
