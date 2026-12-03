import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import test from "node:test";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { initializeModels } from "../src/models/index.js";
import Session from "../src/models/session.model.js";
import User from "../src/models/user.model.js";
import ollama from "../src/config/ollama.js";

const mongoUri = process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017";
const database = `finagent_test_${randomUUID().replaceAll("-", "")}`;

test("sessions isolate finance records and assistant tools across accounts", async (t) => {
    let server;
    t.after(async () => {
        if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
        try {
            if (mongoose.connection.name === database) await mongoose.connection.dropDatabase();
        } finally {
            await mongoose.disconnect();
        }
    });
    await mongoose.connect(mongoUri, { dbName: database, serverSelectionTimeoutMS: 5000 });
    await initializeModels();
    server = createApp().listen(0, "127.0.0.1");
    await once(server, "listening");
    const api = `http://127.0.0.1:${server.address().port}/api`;

    async function request(path, { method = "GET", token, body, headers } = {}) {
        const response = await fetch(`${api}${path}`, {
            method,
            headers: {
                ...(token ? { authorization: `Bearer ${token}` } : {}),
                ...(body ? { "content-type": "application/json" } : {}),
                ...headers,
            },
            body: body ? JSON.stringify(body) : undefined,
        });
        return { status: response.status, headers: response.headers, ...(await response.json()) };
    }

    const post = (path, body, token) => request(path, { method: "POST", body, token });
    const native = (path, body) => request(path, { method: "POST", body, headers: { "x-finagent-client": "native" } });
    const password = "Generated-test-passphrase!";
    const email = "a@example.test";
    for (const path of ["/transactions", "/budgets", "/investments", "/savings-goals", "/analytics/summary", "/auth/me"]) {
        assert.equal((await request(path)).status, 401, path);
    }
    assert.equal((await post("/chat", { message: "Show expenses" })).status, 401);
    assert.equal((await native("/auth/register", { name: "A", email, password: "short" })).status, 400);
    const first = await native("/auth/register", { name: "Account A", email: email.toUpperCase(), password });
    const second = await native("/auth/register", { name: "Account B", email: "b@example.test", password });
    assert.equal(first.status, 201);
    assert.equal(second.status, 201);
    assert.equal(first.data.user.email, email);
    assert.equal(first.data.user.passwordHash, undefined);
    const a = first.data.token;
    const b = second.data.token;
    assert.ok(a && b && a !== b);
    assert.equal(await Session.exists({ tokenHash: a }), null);
    const stored = await User.findById(first.data.user.id).select("+passwordHash");
    assert.notEqual(stored.passwordHash, password);
    assert.equal((await native("/auth/register", { name: "Again", email, password })).status, 409);
    assert.equal((await native("/auth/login", { email, password: "wrong password" })).status, 401);
    assert.equal((await request("/auth/me", { token: a })).data.id, first.data.user.id);

    const period = "?month=12&year=2026";
    const date = "2026-12-02T06:30:00.000Z";
    const entry = await post("/transactions", { type: "expense", category: "food", amount: 35.75, date, description: "First account’s lunch", userId: second.data.user.id }, a);
    assert.equal(entry.status, 201);
    assert.equal(entry.data.userId, first.data.user.id);
    assert.equal((await request(`/transactions${period}`, { token: b })).data.length, 0);
    assert.equal((await request(`/analytics/summary${period}`, { token: b })).data.totalExpenses, 0);
    assert.equal((await request(`/analytics/summary${period}`, { token: a })).data.totalExpenses, 35.75);
    for (const method of ["GET", "PATCH", "DELETE"]) {
        const body = method === "PATCH" ? { amount: 55 } : undefined;
        assert.equal((await request(`/transactions/${entry.data._id}`, { method, token: b, body })).status, 404);
    }

    const budget = await post("/budgets", { category: "all", limit: 500, month: 12, year: 2026 }, a);
    assert.equal(budget.status, 200);
    assert.deepEqual((await request(`/budgets${period}`, { token: b })).data, []);
    assert.equal((await request(`/budgets/${budget.data._id}`, { method: "DELETE", token: b })).status, 404);

    const investment = await post("/investments", { name: "Reserve", type: "emergency_fund" }, a);
    assert.equal(investment.status, 201);
    const accountId = investment.data._id;
    const goal = await post("/savings-goals", { name: "Emergency savings", investmentId: accountId, targetAmount: 500 }, a);
    assert.equal(goal.status, 201);
    assert.equal((await request(`/investments/${accountId}/transactions${period}`, { token: a })).status, 200);
    assert.equal((await request(`/investments/${accountId}/transactions${period}`, { token: b })).status, 404);
    assert.equal((await post(`/investments/${accountId}/transactions`, { type: "contribution", amount: 10 }, b)).status, 404);
    assert.equal((await post("/savings-goals", { name: "Other goal", investmentId: accountId, targetAmount: 500 }, b)).status, 404);
    assert.equal((await post(`/savings-goals/${goal.data._id}/contributions`, { amount: 10 }, b)).status, 404);
    assert.deepEqual((await request("/savings-goals", { token: b })).data, []);

    let tool = { name: "get_financial_summary", arguments: { month: 12, year: 2026 } };
    t.mock.method(ollama, "chat", async ({ messages }) => {
        const result = messages.findLast((message) => message.role === "tool");
        return result
            ? { message: { role: "assistant", content: "Processed test request" } }
            : { message: { role: "assistant", content: "", tool_calls: [{ function: tool }] } };
    });
    for (const [token, total] of [[a, 35.75], [b, 0]]) {
        const chat = await post("/chat", { message: "Show expenses", allowWrites: false }, token);
        assert.equal(chat.data.toolsUsed[0].result.data.totalExpenses, total);
    }
    tool = { name: "add_expense", arguments: { amount: 9, category: "food", description: "AI entry", date } };
    assert.equal((await post("/chat", { message: "Record expense", allowWrites: false }, b)).data.toolsUsed[0].result.success, false);
    assert.equal((await post("/chat", { message: "Record expense", allowWrites: true, userId: first.data.user.id }, b)).data.toolsUsed[0].result.success, true);
    assert.equal((await request(`/analytics/summary${period}`, { token: b })).data.totalExpenses, 9);
    assert.equal((await request(`/analytics/summary${period}`, { token: a })).data.totalExpenses, 35.75);

    const web = await request("/auth/login", { method: "POST", body: { email, password }, headers: { origin: "http://localhost:3000", "x-finagent-client": "web" } });
    assert.equal(web.status, 200);
    assert.equal(web.headers.get("access-control-allow-credentials"), "true");
    assert.equal(web.data.token, undefined);
    const setCookie = web.headers.get("set-cookie");
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Strict/i);
    const cookie = setCookie.split(";")[0];
    assert.equal((await request("/auth/me", { headers: { cookie } })).data.id, first.data.user.id);
    assert.equal((await request("/auth/logout", { method: "POST", headers: { cookie, origin: "https://other.example.test", "x-finagent-client": "web" } })).status, 403);
    assert.equal((await request("/auth/logout", { method: "POST", headers: { cookie } })).status, 403);
    assert.equal((await request("/auth/logout", { method: "POST", headers: { cookie, "x-finagent-client": "web" } })).status, 200);
    assert.equal((await request("/auth/me", { headers: { cookie } })).status, 401);

    assert.equal((await request("/auth/logout", { method: "POST", token: a })).status, 200);
    assert.equal((await request("/auth/me", { token: a })).status, 401);
    await User.findByIdAndUpdate(second.data.user.id, { $inc: { passwordVersion: 1 } });
    assert.equal((await request("/auth/me", { token: b })).status, 401);
    const renewed = await native("/auth/login", { email, password });
    assert.equal((await request("/auth/me", { token: renewed.data.token })).status, 200);
    await Session.updateMany({ userId: first.data.user.id }, { expiresAt: new Date(0) });
    assert.equal((await request("/auth/me", { token: renewed.data.token })).status, 401);
});
