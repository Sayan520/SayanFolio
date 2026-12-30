# TODO

## Backend: make it deployable (deferred)

The new site is live at https://sayan-folio.vercel.app/ (Vercel, project root `web`), but the contact form does not work in production yet because the Flask backend only runs locally.

**Problems in `backend/app.py`**
- SQL Server with `Trusted_Connection=yes` (Windows login), which no cloud host can use.
- `init_db()` runs at import time, so the app crashes if the DB is unreachable.
- No input validation; `request.get_json()` can be `None`.
- `CORS(app)` is open to every origin.
- `debug=True` and `host=0.0.0.0`.
- `finally` references `cursor`/`conn`, which are undefined if the connection fails.
- `requirements.txt` is UTF-16 and breaks `pip` on Linux hosts.

**Plan (recommended)**
1. Move to hosted Postgres (Neon or Supabase) using a `DATABASE_URL` env var.
2. Harden: validate and length-limit fields, return 400s, restrict CORS to the Vercel domain, no debug, create the table lazily, add a honeypot field against bots.
3. Deploy `backend/` as a second Vercel project (Root Directory `backend`).
4. Set `PUBLIC_API_URL` on the `web` project to the backend URL and redeploy.

**Alternatives:** email-only form via Resend/Formspree (no DB), or hosted Azure SQL with a username and password.

Keep secrets such as the DB connection string in Vercel environment variables, never in the repo.

## Content to confirm
- Project descriptions in `web/src/data/projects.ts` are drafts.
- Stats say "1+ years" but the bio says "9+ months".
- Phone number is omitted (the original had only "+91").
- Not yet tested in Safari/Firefox or with reduced motion; UI sound not heard on a real device.
