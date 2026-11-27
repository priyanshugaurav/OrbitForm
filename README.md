# OrbitForm 🚀

**Form endpoints that just work.**  
Zero client SDKs. Zero server config. Submissions routed directly into verified inboxes.

Built on a custom **NanoJS C++17** runtime by [Priyanshu Gaurav](https://priyanshugaurav.space).

---

## Features

- ⚡ **NanoJS Engine** — C++17 JS interpreter, cold start `0ms`, `<4MB RSS`
- 📬 **Email Routing** — DKIM-verified delivery via orbitform.space
- 🔗 **Webhooks** — Real-time HTTP fan-out to Slack, Discord, any REST API
- 🛡️ **Spam Shield** — Honeypot botcheck + disposable email blocking
- 📊 **Dashboard** — Live submission inbox, analytics, automation rules
- 🔑 **Google OAuth** — One-click sign-in, no password required

---

## Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/priyanshugaurav/OrbitForm.git
cd OrbitForm
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Fill in your RESEND_API_KEY, MONGODB_URI, VITE_GOOGLE_CLIENT_ID
```

### 3. Start Backend (NanoJS)
```bash
# Requires nanojs binary — see https://priyanshugaurav.space/nanojs
node backend/mongo_bridge.mjs &   # MongoDB sync bridge
nanojs backend/server.mjs         # NanoJS form server on :8787
```

### 4. Start Frontend
```bash
npm run dev    # Vite dev server on :5173
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `RESEND_API_KEY` | Resend API key for email delivery |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `VITE_API_URL` | Backend URL (default: `http://localhost:8787`) |
| `PORT` | NanoJS server port (default: `8787`) |

---

## Deployment

- **Frontend**: Deploy to [Vercel](https://vercel.com) — static Vite build
- **Backend**: NanoJS server needs a VPS (DigitalOcean, Hetzner, Railway)
- **Domain**: Point `orbitform.space` → Vercel, `api.orbitform.space` → NanoJS server

---

## Architecture

```
User Form  →  NanoJS C++ Server (:8787)
                 ├── Spam Shield (honeypot + disposable filter)
                 ├── MongoDB Atlas (store submissions)
                 ├── Email Delivery (via orbitform.space DKIM)
                 └── Webhooks (HTTP fan-out to integrations)
```

---

Made with ⚡ by [Priyanshu Gaurav](https://priyanshugaurav.space) · NanoJS C++17
