# PluserGames Admin

The admin panel for PluserGames: players, games, deposits, withdrawals, winning
payouts, referrals and the activity log. It runs against the PluserGames API
(the BuzzyCash Go backend) and is meant for staff only.

## How it talks to the API

The browser only calls this site's own `/api/proxy/*` route. The server forwards
each call to `BACKEND_API_URL` with the admin's token, so the API's CORS list does
not need to include the admin domain.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 and sign in with an admin account.

## Admin accounts

Admins are created from the backend container terminal in Coolify:

```bash
./main create-admin --email you@company.com --name "Your Name"   # new super admin
./main create-admin --email you@company.com --reset              # new password
```

Super admins can also add admins from **Settings** in the panel.

## Deploying with Coolify (plusergames.africa)

The repo ships with a `Dockerfile` (Next.js standalone, port 3000).

1. Point `plusergames.africa` at the Coolify server (DNS A record to the server IP).
2. Create an application from this repo, branch `main`, Dockerfile build pack, base directory `/`, port 3000.
3. Optional runtime variable `BACKEND_API_URL` (defaults to `https://buzzycash.viaspark.site/api/v1`).
