# Vault.OS — Legacy Vault

Vault.OS is a React front-end prototype of a digital legacy vault built around a dead man's switch: an admin stores "shards" in a vault, enrolls delegates, and confirms a heartbeat on a 60-minute countdown. If the timer expires, or release is triggered manually, the interface switches into **Protocol Release** mode and shows every shard as auto-released and every delegate as notified.

**Live demo:** https://legacy-vault-mauve.vercel.app

> **Prototype / UI demo only — not a real security product.**
> All data lives in React state and disappears when the page is refreshed. "Encryption" is Base64 encoding (`btoa` / `atob`), not real cryptography. The sign-in flow generates a 6-digit code in the browser and shows it on screen; no email is sent. Nothing is transmitted to delegates. Please do not enter real credentials or secrets.

## Features

- **Simulated admin sign-in** — enter any email address to receive an on-screen 6-digit access code.
- **Control dashboard** — shard count, delegate count, vault status and a live heartbeat countdown.
- **Heartbeat check-in** — resets the 60-minute timer; expiry or `trigger` switches the vault into Protocol Release.
- **Vault** — add, reveal/hide, copy and delete shards.
- **Delegates** — enroll and remove recipients; they move from Standby to Notified while release is active.
- **Audit terminal** — supported commands: `save [text]`, `status`, `pulse`, `reset`, `trigger`, `clear`, `help`.

![Vault.OS control dashboard](screenshots/legacy-vault-dashboard-desktop.png)

![Vault.OS secure shards page](screenshots/legacy-vault-vault-desktop.png)

## Tech stack

- React 19 + Vite 7
- Tailwind CSS 4 (`@tailwindcss/vite`) with custom styles in `src/App.css`
- `lucide-react` icons
- Optional Gemini API hook: `apiKey` in `src/App.jsx` is blank by default; when it is empty, the OTP is generated locally with `Math.random()`.

## Run locally

Requires Node.js 20 or newer.

```bash
npm ci
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run lint     # ESLint
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Project structure

```text
index.html          page shell and metadata
src/main.jsx        React entry point
src/App.jsx         UI, demo state, simulated auth and terminal commands
src/App.css         layout and visual styles
vite.config.js      Vite + React + Tailwind plugins
vercel.json         static deployment settings
```

## Status and limitations

- Front-end prototype only: there is no backend, database, authentication service or real encryption.
- All changes are in-memory and reset on page reload.
- UI labels such as "AES-256 encrypted" and "99.9% integrity" are fictional demo copy, not implemented guarantees.
- The live site is a static Vite build deployed on Vercel.

## Possible next steps

- Real authentication, email delivery and server-side persistence
- Envelope encryption with a managed key service and proper secret sharing
- Automated tests and an accessibility pass
