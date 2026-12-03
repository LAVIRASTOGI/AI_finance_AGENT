import User from "../models/user.model.js";
import { findSession } from "../services/auth.service.js";
import ApiError from "../util/apiError.js";
import { asyncHandler } from "../util/asyncHandler.js";

export const sessionCookie = "finagent_session";

export function getCookieToken(req) {
    const header = req.get("cookie");
    if (!header) return undefined;

    for (const part of header.split(";")) {
        const [name, ...rest] = part.trim().split("=");
        if (name === sessionCookie) return rest.join("=") || undefined;
    }
}

export function getSessionToken(req) {
    const match = /^Bearer ([^ ]+)$/i.exec(req.get("authorization") || "");
    return match?.[1] ?? getCookieToken(req);
}

export const requireAuth = asyncHandler(async (req, res, next) => {
    res.set("Cache-Control", "no-store");

    const session = await findSession(getSessionToken(req));
    if (!session) throw new ApiError(401, "Sign in to continue");

    const user = await User.findById(session.userId).select("+passwordVersion").lean();
    if (!user || (user.passwordVersion ?? 0) !== session.passwordVersion) {
        throw new ApiError(401, "Sign in to continue");
    }

    req.user = user;
    next();
});
