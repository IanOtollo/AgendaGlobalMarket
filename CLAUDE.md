# Agenda Global Market — Field Service Management

Next.js 14 (App Router) · TypeScript · Tailwind 3.4 · Framer Motion · lucide-react. Data: Convex (tables `records` and `meta`, functions in `convex/`), reached only from server route handlers behind `/api/db`; falls back to `data/db.json` when `CONVEX_URL`/`APP_SECRET` are unset.

## UI work
- Follow `docs/ui-spec.md` for all public-site UI work. Tokens: `docs/design-system.md`. Audit and open decisions: `docs/ui-audit.md`.
- Work **one phase at a time** (spec section 15). After each phase: run the app, screenshot at 390 px and 1440 px, review against the spec, fix gaps, then report and wait for approval.
- These project rules override the global frontend defaults where they differ:
  - Color: the client's navy `#101F42` / yellow `#FFC105` palette on a white background (his brief: "retain the navy/yellow colour combination"). No new hues or gradients. Yellow is a fill with navy text, never text or a thin line on white. The public site is always light (no dark theme).
  - Fonts must be self-hosted (the dev server cannot reliably download Google Fonts).
  - Never invent business facts (counts, ratings, guarantees, payment methods, hours). Compute from data or leave out.
- Product rules: field professionals sign in at `/login` and use `/pro/<their-name>` (their dashboard, work orders, charges and profile); customers contact the **single admin number** (call or WhatsApp). Individual pro phone numbers are never shown publicly. Customers have no accounts; there are no online payments.
- Public pages must not receive private data (worker or customer phones, work orders, payments).
- Positioning (client brief, see `docs/proposal-property-care-platform.md`): a managed **Property Care Management Platform**, never a directory. The home page leads with the request (hero panel, `/request-a-quote`), not with people; pros appear only as "our verified network" that the office assigns. Never add a way to contact or negotiate with a pro directly.
- **Verification.** Only pros with `verification.status === "verified"` are public (`isListed` in `src/lib/team.ts`, used by `src/server/public.ts`). The admin vets and verifies in the worker drawer (`verification-panel.tsx`); the public profile shows exactly the checks ticked. New workers start as pending.
- 14 services live in `DEFAULT_TRADES` (`src/lib/trades.ts`) with page content in `src/content/services.ts`. Public forms (quote, booking, corporate, pro application) post to `POST /api/request` (same-origin, honeypot, time trap, database rate limits, photo type sniffing, max 3 photos); each becomes a `Request` with a `kind` in the admin Requests inbox.

## Security model (Phase 0.5)
- The public site is rendered from `src/server/public.ts` only (a field-by-field whitelist). Never spread a provider object into a public payload.
- `/admin/*`, `/api/db` and `/api/db/stream` need the admin session (signed cookie). Checked in `src/middleware.ts`, the admin layout and every route handler. One admin account; credentials live in `.env.local` (`npm run admin:create`).
- **Pro portal (role-based access).** One sign-in page (`/login`) for both roles; the name typed decides which. Pros have their own login (`provider.loginId` + a password hash kept apart in Convex `meta` under `cred:<providerId>` or `data/creds.json`, never in any record the browser receives; the admin sets it in the worker drawer via `POST /api/db/creds`) and live at `/pro/<their-name>` (dashboard, work orders, profile). A pro who opens any `/admin` address is sent to their own account; an admin who opens `/pro/...` is sent to `/admin`; `/api/db*` is closed to pros and `/api/pro/*` to everyone else. Pros reach data only through `src/server/pro.ts` and `src/server/pro-profile.ts` (their own jobs only; field-by-field output; fixed action list: start, save/complete their own service/part lines, notes and tasks; no delete; completed jobs are locked until the admin reopens them). Pro-entered lines are tagged `by: "pro"` and total into the invoice; the admin approves them (`reviewedAt`). A pro session is re-checked against the database on EVERY request (`getPro` in `src/server/auth.ts`): resigned or let-go, login switched off, or password reset/changed (`sessionsValidFrom`) ends it at once. Never widen the pro server files to spread a record.
- **Sign-in hardening.** Session cookie: HttpOnly, SameSite=Strict, Secure and `__Host-` prefixed in production, 8 h, signed (HMAC-SHA256) with an issue time. Failed attempts are throttled in the database (`convex/db.ts` `throttle`, `src/server/guard.ts`): 6 per account and 20 per address per 15 min, shared by every server instance. Passwords chosen by people: at least 10 characters, no common or repetitive ones (`src/lib/password-policy.ts`); the demo seed writes its own hashes and is exempt. The public contact form has a honeypot, a required time trap and database-backed limits. Next's image optimizer is switched off (`images.unoptimized`). Run `npm audit` and keep Next on the latest 14.2.x until the planned move to a supported major.
- The only public APIs are `GET/POST /api/rate/[id]`, `GET /api/public/data` (cached 30 s, public model only) and `POST /api/contact` (the website contact form: same-origin only, rate-limited, honeypot, validated, capped at 300 waiting requests; it can only add one new `request`, which shows in the admin under Requests, and returns just `ok`).
- `npm run test:privacy` (server must be running) fails if any public page, script, API or stream contains private data or a phone number other than the admin line. Run it after any change to public pages or APIs.
- Run the site with `npm run dev:keepalive` (auto-restarts on failure). There is no demo data: a new install starts empty.

## Backend (Convex)
- The browser never talks to Convex. `src/server/db.ts` calls it with `APP_SECRET`, which every private Convex function checks. Set `APP_SECRET` in the Convex dashboard and in Vercel, plus `CONVEX_URL` in Vercel. `CONVEX_DEPLOY_KEY` is for the CLI only: never commit it or add it to Vercel.
- Deploy functions with `npx convex dev --once` (dev) or `npx convex deploy` (production deployment, then re-set `APP_SECRET` there).
- Worker photos live in Convex file storage and are served through `/api/photo/[id]`.
- `ADMIN_AUTH=open` temporarily disables sign-in (see `src/server/auth.ts`); remove it to enforce login.

## Reliability
- Admin saves send only the records that changed (`PATCH /api/db`). There is no whole-database write and no delete anywhere: staff are marked resigned or let go, never removed, so a stale tab cannot make a profile disappear.
- The public site is built from `getPublicDb()` (providers, ratings, settings only), cached 30 s per server instance and served stale if Convex is briefly unreachable. Public pages use `revalidate = 30` (ISR); visitors poll `/api/public/data` once a minute instead of holding a connection.
- Settings has a "Download backup" button (`GET /api/db/export`). Lists in admin are paginated (`src/components/ui/pagination.tsx`).
