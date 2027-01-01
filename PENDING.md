# Jain Match — Pending items (as of Jan 1, 2027)

Working notes tracked at the repo root (`PENDING.md`).
Last updated after commit `f740099`.

## Before public launch (website content)
- [ ] Replace placeholder contact details in `jain-match-demo/src/content/site-config.ts`:
  - `whatsappNumber` / `whatsappDisplay` (currently `91XXXXXXXXXX`)
  - `phoneNumber` / `phoneDisplay` (currently `+91XXXXXXXXXX`)
  - `email` (currently `hello@jainmatch.example`)
- [ ] Set explainer video in `site-config.ts`: `video.youtubeUrl` (YouTube, unlisted is fine) or `video.mp4Url` (file in `public/videos/`), and optionally `video.posterImage`. Until then the placeholder poster with chapter chips shows.
- [ ] Replace the 3 sample testimonials (`testimonials` array, all flagged `placeholder: true`) with real stories and set `placeholder: false` (or empty the list to hide the section).
- [ ] Review/adjust copy on `/main` (hero, 6 steps, two match flows, values, audience, FAQ) — all editable in `site-config.ts`.
- [ ] Review `/privacy`, `/terms`, and the responsibility disclaimer wording with the business/legal owner.
- [ ] Confirm production `APP_URL` env var is the real public domain (local `.env.local` has `http://localhost:3000`).
- [ ] Note: "up to 5 matches waiting" is stated on the site, but backend `introduction-eligibility.ts` currently allows only 1 open introduction per person. Needs separate backend/SQL change to be accurate.

## Website registration (agreed direction, not built yet)
- [ ] Public registration form at `/main/register` (currently a "coming soon" placeholder page with WhatsApp CTA):
  - 3 steps: About you → What you're looking for → Confirm (WhatsApp number + consent to Privacy/Terms/Disclaimer).
  - Built-in anti-spam: hidden honeypot, time-trap, duplicate WhatsApp-number guard, basic per-IP rate limit.
- [ ] New table `registration_requests` via `docs/sql/registration-requests.sql` (RLS on, service role only). Pending requests only — never directly in `persons` or the matching pool.
- [ ] `/backoffice/registrations` approval queue: Pending / Approved / Rejected tabs, waiting-time badge for the 24-hour promise; Approve auto-creates active profile + preferences with generated profile code; Reject with optional note.
- [ ] Dashboard card "Pending registrations" with link.
- [ ] WhatsApp approval confirmation: utility template (to be created on Meta side) + env var for template name; until configured, show manual "notify on WhatsApp" fallback.
- [ ] Remove `noindex` from `/main/register` metadata once the real form is live.
- [ ] Update `/main` copy from "Register in minutes" on website flow once the form is actually usable (currently points to placeholder).

## Other notes
- Backend limits: backend on-demand search cooldown is 5 days and 1 open introduction per person; 7-day response window is in `biodata-links`/introduction expiry logic — verify these match the public 7 days / 5 waiting / 24 hrs promises before launch.
- Coming Soon page (`/`) is intentionally left as-is (includes "Jain Match", "Jain life partner", "Jai Jinendra") per latest instruction.
- Old admin URLs 308-redirect to `/backoffice/...`; Basic Auth protects everything except public pages and machine routes.
- Repo: `E:\JMM_Demo\jain-match-demo` (remote `JMM` = github.com/HarshSalot/JMM, branch `master`).
