import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import Session from "../models/session.model.js";
import ApiError from "../util/apiError.js";

const BCRYPT_ROUNDS = 12;
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
// Dummy hash so missing users still pay the bcrypt cost (same timing as a real check).
const dummyHash = bcrypt.hash(randomBytes(32).toString("hex"), BCRYPT_ROUNDS);

const hashToken = (token) => createHash("sha256").update(token).digest("hex");
const isSessionToken = (token) => typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);

export function normalizeEmail(value) {
    const email = typeof value === "string" ? value.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
        throw new ApiError(400, "Enter a valid email address");
    }
    return email;
}

export async function hashNewPassword(password) {
    if (typeof password !== "string" || [...password].length < 12 || bcrypt.truncates(password) || !password.trim()) {
        throw new ApiError(400, "Use at least 12 characters and no more than 72 UTF-8 bytes for your password");
    }
    return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function publicUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        timezone: user.timezone,
    };
}

export async function register(body) {
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 100) throw new ApiError(400, "Enter a name up to 100 characters");

    const email = normalizeEmail(body.email);
    const passwordHash = await hashNewPassword(body.password);
    return User.create({ name, email, passwordHash });
}

export async function verifyLogin(body) {
    const email = normalizeEmail(body?.email);
    const password = body?.password;

    if (typeof password !== "string" || !password || bcrypt.truncates(password)) {
        throw new ApiError(401, "Invalid email or password");
    }

    const user = await User.findOne({ email }).select("+passwordHash +passwordVersion");
    const matched = await bcrypt.compare(password, user?.passwordHash ?? await dummyHash);

    if (!user || !matched) {
        throw new ApiError(401, "Invalid email or password");
    }

    return user;
}

export async function createSession(user) {
    const token = randomBytes(32).toString("base64url");

    await Session.create({
        userId: user._id,
        tokenHash: hashToken(token),
        passwordVersion: user.passwordVersion ?? 0,
        expiresAt: new Date(Date.now() + SESSION_MS),
    });

    return { token, maxAge: SESSION_MS };
}

export function findSession(token) {
    if (!isSessionToken(token)) return null;
    return Session.findOne({
        tokenHash: hashToken(token),
        expiresAt: { $gt: new Date() },
    }).lean();
}

export async function revokeSession(token) {
    if (isSessionToken(token)) {
        await Session.deleteOne({ tokenHash: hashToken(token) });
    }
}
