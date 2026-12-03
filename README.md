# FinAgent AI

FinAgent AI is a personal finance tracker with a React Native and Expo client for mobile and web. Use it to record income and expenses, set monthly budgets, track savings goals and investments, and ask an AI assistant about your records. The app displays amounts in INR and uses India time for dates and reporting months.

This repository contains the Express API. MongoDB stores accounts, sessions, and financial records. Ollama runs the model that the assistant uses to call finance tools for the signed-in account.

- [Run the app locally](#run-the-app-locally)
- [Connect a phone over HTTPS with Cloudflare](#connect-a-phone-over-https-with-cloudflare)
- [API reference](#api-reference)
- [Tests and troubleshooting](#tests-and-troubleshooting)

## Run the app locally

The commands below use Windows PowerShell. Use a supported LTS release of Node.js that satisfies both projects, such as Node.js 24.3 or later in the 24.x line. The `.cmd` forms of npm and npx also work when PowerShell script execution is restricted. [Node.js downloads](https://nodejs.org/en/download)

### 1. Get the backend and frontend

Run these commands from the folder where both repositories should live. If you already have them in sibling `backend` and `frontend` folders, use those copies.

```powershell
git clone https://github.com/LAVIRASTOGI/AI_finance_AGENT.git backend
git clone https://github.com/LAVIRASTOGI/AI_finance_AGENT_frontend.git frontend
```

### 2. Start MongoDB

Install MongoDB Community Server and select **Install MongoD as a Service** in the Windows installer. Check that the default service is running. If it is stopped, run `Start-Service MongoDB` in an elevated PowerShell window. For an existing MongoDB server, use its connection string in `MONGO_URI` instead. [MongoDB installation guide](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/)

```powershell
Get-Service -Name MongoDB
Test-NetConnection 127.0.0.1 -Port 27017
```

### 3. Set up Ollama for Ask AI

Install and open Ollama for Windows. Download the model used by the backend and check that Ollama can serve it. To use a different model, choose one with tool-calling support and set `OLLAMA_MODEL` to the exact installed tag. The rest of the app can run while Ollama is offline. [Ollama for Windows](https://ollama.com/download/windows) · [Qwen3 model](https://ollama.com/library/qwen3:4b)

```powershell
ollama pull qwen3:4b
ollama list
Invoke-RestMethod http://127.0.0.1:11434/api/tags
```

### 4. Configure and start the backend

In the first terminal, run the following from the folder containing both repositories. If you already have a `backend/.env`, review it against `.env.example` before starting.

```powershell
Set-Location backend
npm.cmd ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd start
```

Keep that terminal open. From another terminal, verify that the API responds and reports `database: connected`.

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

| Backend setting | Local value | Purpose |
| --- | --- | --- |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/finagent_ai` | MongoDB server and database. Keep connection strings with credentials out of Git. |
| `NODE_ENV` | `development` | Use development for local HTTP. Production enables Secure session cookies. |
| `PORT` | `5000` | HTTP port for the API. |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed browser origins. Separate multiple origins with commas and omit paths and trailing slashes. |
| `OLLAMA_HOST` | `http://127.0.0.1:11434` | Ollama server address. |
| `OLLAMA_MODEL` | `qwen3:4b` | Installed model tag used by the assistant. |
| `AUTH_COOKIE_SECURE` | Unset | Set to `true` to enable Secure cookies even outside production. |
| `HOST` | `127.0.0.1` | Value printed in the startup log. The current server listens on `0.0.0.0` regardless of this setting. |

Use `npm.cmd run dev` to restart the backend automatically when source files change. Restart it after editing `.env`.

### 5. Start the Expo frontend

In a second terminal, open the `frontend` folder and install its dependencies.

```powershell
npm.cmd ci
```

| Where to run | Command | API address |
| --- | --- | --- |
| Web browser on the development PC | `npm.cmd run web` | Open `http://localhost:3000` and use `http://localhost:5000/api`. Use `localhost` for both so the browser can keep the session cookie. |
| Physical phone | `npm.cmd start` | Open the project in a compatible Expo Go client or development build. Use the [Cloudflare HTTPS URL](#connect-a-phone-over-https-with-cloudflare) or `http://<PC-LAN-IP>:5000/api` on the same trusted network. |
| Android emulator | `npm.cmd run android` | From the standard Android emulator, use `http://10.0.2.2:5000/api`. |
| iOS Simulator on macOS | `npm run ios` | When the backend runs on the same Mac, use `http://127.0.0.1:5000/api`. |

On the sign-in screen, open **Backend settings** with the gear icon and enter the API address. Choose **Create account** or sign in. Passwords must be at least 12 characters and at most 72 UTF-8 bytes. Use **Explore demo** to try the interface with sample data before signing in. [Expo environment setup](https://docs.expo.dev/get-started/set-up-your-environment/)

### 6. Try the main workflow

1. In **Activity**, add an income or expense. Open **Overview** to see monthly totals and spending by category.
2. In **Plan**, set a monthly budget. To create a savings goal, first add an active investment in **Portfolio** that has no goal linked to it.
3. In **Portfolio**, record contributions or withdrawals. Contributions made through a savings goal also update the linked investment's history.
4. In **Ask AI**, try “How much did I spend this month?” Turn off the write switch for a read-only request. With writes enabled, the assistant can make changes through its finance tools.

## Connect a phone over HTTPS with Cloudflare

A Quick Tunnel provides a temporary public HTTPS address for the API. The phone connects to Cloudflare over HTTPS, and `cloudflared` forwards requests to the local HTTP server. Anyone with the generated URL can reach the API, so use a development database with sample data for a shared demo. FinAgent still requires sign-in for finance and chat requests. [Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

### 1. Install cloudflared on Windows

```powershell
winget install --id Cloudflare.cloudflared --exact
```

Open a new PowerShell window after installation and confirm that `cloudflared` is available. If WinGet is unavailable, use Cloudflare's Windows installer. [Cloudflare downloads](https://developers.cloudflare.com/tunnel/downloads/)

```powershell
cloudflared --version
```

### 2. Start the backend, then run the tunnel

Keep the backend running on port 5000. In the separate PowerShell window, verify local health and start the tunnel.

```powershell
Invoke-RestMethod http://localhost:5000/api/health
cloudflared tunnel --url http://localhost:5000
```

If you set a custom `PORT`, use the same port in both commands. Copy the `https://…trycloudflare.com` address printed by `cloudflared`. Keep the backend and tunnel terminals open.

### 3. Verify the public API and connect the phone

Replace the example address with the one printed in your terminal. The response should report `database: connected`.

```powershell
$finAgentTunnelUrl = 'https://your-generated-host.trycloudflare.com'
Invoke-RestMethod "${finAgentTunnelUrl}/api/health"
```

In the mobile app, set **Backend settings** to the tunnel address ending in `/api`, for example `https://your-generated-host.trycloudflare.com/api`, then sign in. Port 5000 serves the API, so opening the tunnel root in a browser returns a route error. Use `/api/health` for the browser check and start Expo separately to load the mobile app.

The current frontend reads its default API addresses from `frontend/src/constants/config.ts`. To keep using your tunnel address after relaunching the app, update `defaultNativeApiUrl` there and reload Expo. The app can replace a saved Quick Tunnel address when it differs from the configured default. A new Quick Tunnel can print a new hostname, so update the API address whenever it changes.

Press **Ctrl+C** in the `cloudflared` terminal when you're done sharing. For a stable hostname, create a named tunnel in the Cloudflare dashboard, run the Windows connector command shown there, and publish a hostname that points to `http://localhost:5000`. [Cloudflare named tunnel setup](https://developers.cloudflare.com/tunnel/get-started/)

### Hosting the web app over HTTPS

Keep local Expo web on `http://localhost:3000` with the local API, or deploy the Expo web build and API on one HTTPS hostname. For a shared web deployment, run `npx.cmd expo export --platform web` from `frontend`, serve the generated `dist` on that hostname, and route `/api/*` to Express through the same web server or reverse proxy. Set `defaultWebApiUrl` in `frontend/src/constants/config.ts` to the public HTTPS address ending in `/api` before exporting. Set `FRONTEND_URL` to the public web origin and enable Secure cookies with `NODE_ENV=production` or `AUTH_COOKIE_SECURE=true`. If using a named Cloudflare Tunnel for this setup, point it at the web server that handles both routes.

## API reference

The base path is `/api`. Native clients send `X-FinAgent-Client: native` on registration or login, then use the returned token as `Authorization: Bearer <token>`. Browser clients use `credentials: 'include'` and send `X-FinAgent-Client: web` on requests that change state. Sessions expire after seven days, and signing out revokes the current session.

| Methods | Path under `/api` | Use |
| --- | --- | --- |
| GET | `/health` | Check API and MongoDB status. |
| POST | `/auth/register`, `/auth/login`, `/auth/logout` | Register with `name`, `email`, and `password`. Sign in with `email` and `password`, or revoke the current session. |
| GET | `/auth/me` | Get the signed-in account. |
| GET, POST | `/transactions` | List or create income and expenses. |
| GET, PATCH, DELETE | `/transactions/:id` | Read, edit, or delete a transaction. |
| GET, POST | `/budgets` | List budgets or set a category limit for a month. |
| DELETE | `/budgets/:id` | Delete a budget. |
| GET, POST | `/savings-goals` | List or create savings goals. |
| PATCH, DELETE | `/savings-goals/:id` | Update or delete a savings goal. |
| POST | `/savings-goals/:id/contributions` | Contribute to a savings goal. |
| GET, POST | `/investments` | List or create investments. |
| GET, PATCH, DELETE | `/investments/:id` | Read, edit, or delete an investment. |
| GET, POST | `/investments/:id/transactions` | Read investment history or record an investment transaction. |
| GET | `/analytics/summary`, `/analytics/categories`, `/analytics/investments` | Get financial, category, and investment summaries. |
| POST | `/chat` | Send a JSON `message` and optional boolean `allowWrites`, which defaults to `false`. |

Finance requests and assistant tools use the account from the session. If you're upgrading from a build that used a shared development account, its records remain linked to that original MongoDB user ID. The current checkout has no `scripts/createDevUser.js` migration command.

## Tests and troubleshooting

From `backend`, run `npm.cmd test`. The suite uses MongoDB on port 27017 by default. To use a separate test server, set `TEST_MONGO_URI` in the terminal before running the suite. It creates and removes its own temporary database and simulates Ollama responses for the account isolation checks.

From `frontend`, run `npm.cmd run typecheck` to verify TypeScript.

| Symptom | What to check |
| --- | --- |
| Backend fails during startup | Check that MongoDB is running and `MONGO_URI` points to it. Run the backend commands from `backend` so it loads the right `.env`. |
| Local health check cannot connect | Confirm the backend is still running and that the request uses its configured `PORT`. |
| Tunnel returns HTTP 502 | Run the local health check on the same machine as `cloudflared`. If `localhost` resolves to IPv6 on your machine, try `cloudflared tunnel --url http://127.0.0.1:5000`. |
| Phone connects to the wrong API | Compare **Backend settings** and `defaultNativeApiUrl` with the current tunnel address. |
| Browser sign-in fails | Use matching schemes and hostnames for the web app and API. Check `FRONTEND_URL` and the browser's cookie settings. For local HTTP, use development mode with `AUTH_COOKIE_SECURE` unset. |
| Ask AI fails while other screens work | Check `OLLAMA_HOST`, confirm the tag in `ollama list`, and inspect the backend terminal for the model error. |
