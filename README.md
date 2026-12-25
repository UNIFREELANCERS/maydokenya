# MAYDO

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `DIRECT_URL`,
   `BETTER_AUTH_URL`, and a random `BETTER_AUTH_SECRET` of at least 32
   characters.
3. Generate the Prisma client with `npm run db:generate`.
4. Apply migrations to the configured PostgreSQL database with
   `npm run db:migrate:dev`.
5. Start the app with `npm run dev`.

For Supabase on Vercel, use the transaction pooler URL (port `6543`) for
`DATABASE_URL` and the session pooler or direct URL (port `5432`) for
`DIRECT_URL`. Add `pgbouncer=true` to the transaction-pooler URL. `DIRECT_URL`
is used by Prisma Migrate. Do not commit `.env` or production credentials.

## Google sign-up

1. In Google Cloud Console, configure the OAuth consent screen and create an
   OAuth client ID with application type **Web application**.
2. Add the app origins (for example, `http://localhost:3000` and
   `https://maydokenya.vercel.app`) to **Authorized JavaScript origins**.
3. Add `BETTER_AUTH_URL/api/auth/callback/google` to **Authorized redirect
   URIs** (for example, `http://localhost:3000/api/auth/callback/google` and
   `https://maydokenya.vercel.app/api/auth/callback/google`).
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env` for local
   development and as server-side environment variables in Vercel. Set
   `BETTER_AUTH_URL` to the matching origin in each environment, then restart
   or redeploy the app.

The Google sign-up button is enabled only when both credentials are present.
Keep the client secret private and never use a `NEXT_PUBLIC_` prefix.

Add these values as server-side environment variables in the Vercel project
for each required environment (Preview and Production). Never prefix database,
auth, Paystack, M-Pesa, or Cloudinary secrets with `NEXT_PUBLIC_`. Apply
committed migrations with `npm run db:migrate:deploy` from a trusted
environment configured with `DIRECT_URL`; Vercel builds do not run migrations.

For first-owner setup, configure `ADMIN_BOOTSTRAP_TOKEN` as a private Vercel
environment variable with at least 32 characters. After the database migration
is applied, create an account at `/account`, sign in, and open `/admin/setup`
to claim the single owner role. The claim is transactionally recorded and
cannot be repeated. Remove `ADMIN_BOOTSTRAP_TOKEN` from Vercel after the owner
has been set up, then redeploy.

The initial migration creates the application tables but does not insert
catalog, staff, inventory, or other business records. Seed only verified
business data after the owner has supplied it.

## Database commands

- `npm run db:validate` checks the Prisma schema without connecting to a
  database.
- `npm run db:generate` generates the typed Prisma client.
- `npm run db:migrate:dev` creates/applies development migrations.
- `npm run db:migrate:deploy` applies committed migrations. Vercel production
  builds run this before the Next.js build; preview builds do not migrate.
- `npm run db:bootstrap-admin` grants the `OWNER` role to an existing active
  account when `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_STAFF_NUMBER` are
  set for that one-time command. Never expose those values publicly.

The auth and database-backed features require a configured PostgreSQL
database. Paystack card payments use test mode by default. Keep `PAYSTACK_MODE=test`
until sandbox testing has passed. Live mode requires a live Paystack secret
key and a webhook signing secret; provider credentials are never placed in
client-side code.





postgresql://postgres.bhpujfmditrtiqyulnio:[YOUR-DATABASE-PASSWORD]@aws-1-eu-west-2.pooler.supabase.com:6543/postgres   = transaction

postgresql://postgres.bhpujfmditrtiqyulnio:[YOUR-DATABASE-PASSWORD]@aws-1-eu-west-2.pooler.supabase.com:5432/postgres



