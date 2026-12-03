# FinAgent backend

Run `npm ci`, copy `.env.example` to `.env`, then run `npm start`. MongoDB stores user accounts, their financial records, and session token digests. Ollama provides AI chat. The API binds to loopback by default.

## Accounts and sessions

| Endpoint | Purpose |
| --- | --- |
| `POST /api/auth/register` | Create an account with `name`, `email`, and a password of at least 12 characters and at most 72 UTF-8 bytes. |
| `POST /api/auth/login` | Sign in with `email` and `password`. |
| `GET /api/auth/me` | Get the signed-in account. |
| `POST /api/auth/logout` | Revoke the current session. |

Native API clients send `X-FinAgent-Client: native` on registration and login, then `Authorization: Bearer <token>` on protected requests. Web clients send credentials using `fetch` with `credentials: 'include'` and `X-FinAgent-Client: web` for requests that change state. Serve the web app and API on the same site and set `FRONTEND_URL` to the browser origin. Production cookies require HTTPS. Auth sessions expire after seven days.

Transactions, analytics, budgets, goals, investments, and `/api/chat` use the account resolved from the session. AI writes also require `allowWrites: true` on the individual chat request.

## Keep records from the previous development account

Records stay linked to the MongoDB user who owns them. If you previously used the built-in development account, set `DEV_USER_ID` to the existing account’s ID and run the local password rotation below from `backend`. Optionally set `FINAGENT_DEV_USER_EMAIL` first to change that account’s sign-in email. The existing account ID and its records are preserved.

```powershell
$secret = Read-Host 'New development account password' -AsSecureString
$env:FINAGENT_DEV_USER_PASSWORD = [pscredential]::new('finagent', $secret).GetNetworkCredential().Password
try { node scripts/createDevUser.js } finally { Remove-Item Env:FINAGENT_DEV_USER_PASSWORD }
```

Sign in with the email printed by the command and the new password. `DEV_USER_ID` is used by the local maintenance and seed scripts.

## Test account isolation

`npm test` requires a local MongoDB instance on port 27017. Set `TEST_MONGO_URI` to use a different test server. The suite creates and removes its own randomly named database and simulates Ollama responses when testing AI tool access.
