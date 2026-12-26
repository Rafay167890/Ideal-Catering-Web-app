# Ideal Catering Karachi

A responsive catering MVP for Karachi customers. It includes a live menu API, an event enquiry form saved to SQLite, and a server side OpenRouter chat endpoint.

## Run locally

1. Install Node.js 22.5 or newer.
2. Copy `.env.example` to `.env` and add an OpenRouter key. Set `WHATSAPP_NUMBER` to the business WhatsApp number in international digits (for example, `923XXXXXXXXX`) when available.
3. Run `npm start` and open `http://localhost:3000`.

The SQLite database is created automatically at `data/ideal-catering.sqlite`. Keep the `data` directory on persistent storage when hosting; an ephemeral server filesystem will lose enquiries during redeploys. The app creates its schema on first launch.

## Deploy

### Vercel

Import the GitHub repository in Vercel with the repository root as the project root. Keep the default framework/preset settings, with no custom `public` output directory and no custom build command. Vercel serves `public/` as the website and deploys each file in `api/` as an independent endpoint.

Configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` (optional), `SITE_URL`, and `WHATSAPP_NUMBER` in Vercel project environment settings. Run `supabase-schema.sql` in the Supabase SQL Editor to create the persistent enquiries table. Run `npm run check` locally before pushing.

Vercel's function filesystem is ephemeral, so production bookings use Supabase rather than SQLite. The Supabase service role key is read only by the backend function and must never be included in frontend code.

### Persistent Node host

Deploy as a Node web service on a host that supports Node 22.5+ and persistent disk storage. Set the start command to `npm start` and mount persistent storage at the app's `data` directory. Use a managed persistent database instead of local SQLite if deploying multiple app instances. The OpenRouter key must remain a server environment secret; do not put it in frontend code.

The AI assistant needs an active OpenRouter account/key and provider/model access. Without a key, the rest of the application remains usable and the chat returns a clear setup message. The default menu and prices are sample business data; update the `menu` array in `server.js` to the actual offerings before accepting customer orders.

## API

- `GET /api/health` — service, database and AI setup status.
- `GET /api/menu` — current menu and PKR per-person prices.
- `GET /api/wedding-packages` — sample Mehndi/Mayoon, Shaadi and Valima menus with per-person food prices.
- `GET /api/config` — public contact configuration (never secrets).
- `POST /api/inquiries` — validate and save a catering enquiry.
- `POST /api/chat` — send recent conversation messages to OpenRouter.
