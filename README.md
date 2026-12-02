# Keepup

The keepup.world website: a React app with a small Node.js server and a SQLite database.

## Deploy on Hostinger

Create it as a **Web App** (Node.js) imported from this repository, not with the older "Git" file pull, which cannot run the server.

| Setting | Value |
| --- | --- |
| Framework preset | Other (not Vite) |
| Branch | `main` |
| Node.js version | 24 |
| Build command | `npm run build` |
| Output directory | leave empty |
| Entry file | `server/start.mjs` |
| Environment variable | `ADMIN_PASSWORD` = a password of 12+ characters |

Every push to `main` redeploys the site.

## Editing content

Go to `/admin` and log in with `ADMIN_PASSWORD`. Events, essays, store items, settings and email signups live in `~/keepup-data/keepup.db` on the server, outside the app folder, so redeploys keep them. Back that folder up.

After the first start the database is the source of the content. Changing the starter text in `server/db.mjs` later does not change a live site; use `/admin`.

## Run locally

    npm install
    npm run dev

To use `/admin` locally, set `ADMIN_PASSWORD` in your shell first.
