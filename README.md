# Ansh Dev Terminal — full-stack retro portfolio

A complete, connected Next.js 15 app: boot sequence, real auth, a command
terminal reading live data, and an admin dashboard — all wired to Postgres.

## Pages

- `/` — boot animation, then redirects to `/login` or `/terminal`.
- `/login` — login, register, and forgot-password tabs (NextAuth Credentials).
- `/reset-password?token=...` — consumes a password-reset token.
- `/terminal` — the command terminal (protected — redirects to `/login` if signed out).
- `/admin` — dashboard: overview, messages, CRUD for projects/skills/experience/certificates,
  analytics (protected — redirects non-admins back to `/terminal`).
- `not-found.tsx` — styled `ERROR 404 / COMMAND NOT FOUND` page.

## Data flow

- All content (`projects`, `skills`, `experience`, `certificates`) lives in
  Postgres via Prisma. The terminal's commands `fetch()` these API routes
  live — there is no mock/hardcoded content in the terminal page itself.
- `GET` on `/api/admin/*` routes is public (so the terminal commands can read
  it). `POST` / `PATCH` / `DELETE` on the same routes require an admin
  session, checked server-side in every handler.
- `/api/contact` (public) writes to the `Message` table; `/api/admin/messages`
  (admin-only) reads them for the dashboard.
- Passwords are bcrypt-hashed server-side (cost 12), never client-side.
- The first account ever registered becomes admin (`app/api/register/route.ts`).
  Change this before going live if you want a fixed owner account.

## Setup

```bash
npm install
cp .env.example .env        # fill in Supabase DATABASE_URL + NEXTAUTH_SECRET
npx prisma db push          # creates tables in Supabase
npm run db:seed             # seeds real project/skill/experience/certificate data
npm run dev
```

Visit `http://localhost:3000`, register the first account (it becomes admin),
and you're in.

## Forgot password

`/api/forgot-password` issues a token and returns it directly in the response
(`devResetLink`) since no email provider is configured yet. Wire up
Resend/Nodemailer in that route to actually send email, then remove the
`devResetLink` field from the response.

## Deploying

1. Push this repo to GitHub.
2. Create a Supabase project → copy the pooled connection string into
   `DATABASE_URL` in Vercel's environment variables (and `NEXTAUTH_SECRET`,
   `NEXTAUTH_URL` set to your production domain).
3. Import the repo in Vercel → Deploy.
4. Run `npx prisma db push && npm run db:seed` once against the production
   database (locally, pointed at the prod `DATABASE_URL`).

## Notes / next steps

- `app/api/admin/skills|experience|certificates` follow the exact same
  public-GET / admin-gated-mutation pattern as `projects` — extend them the
  same way if you add new content types.
- "Remember me" currently relies on NextAuth's default JWT session length;
  for a shorter session when unchecked, add a custom `maxAge` via the
  `jwt` callback in `lib/auth.ts` keyed off a flag passed from the login form.
- Retro keyboard sound effects were intentionally left out (no audio assets
  in this environment) — drop an mp3 in `public/` and play it on `keydown`
  in `app/terminal/page.tsx` if you want that.
