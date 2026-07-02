# ClickCard

ClickCard is a Next.js/Supabase MVP for creating branded campaign preview links, recording click events, and redirecting visitors to a validated destination URL.

## Stack

- Next.js App Router
- React + TypeScript strict
- Tailwind CSS
- Supabase Auth, Postgres, Row Level Security, and Storage

## Environment setup

Copy the example file and fill in real Supabase credentials:

```bash
cp .env.example .env.local
```

Required variables:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_EMAILS=owner@example.com,admin@example.com
IP_HASH_SALT=replace-with-random-secret
```

Notes:

- Do not commit `.env.local`.
- `SUPABASE_SERVICE_ROLE_KEY` is only used server-side for admin review actions.
- Local builds can compile without real Supabase credentials, but login, campaign CRUD, uploads, redirects, and admin review require a configured Supabase project.

## NPM commands

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run lint
```

`npm run lint` uses `eslint .` because recent Next.js versions removed the old `next lint` command.

## Supabase setup

1. Create a Supabase project.
2. Run the SQL migration:

```bash
# Option A: paste into the Supabase SQL editor
supabase/001_clickcard_schema.sql

# Option B: with Supabase CLI in a configured project
supabase db push
```

3. Confirm the public Storage bucket exists:

- Bucket name: `campaign-images`
- Public: yes
- File size limit: 5 MB
- Allowed MIME types: `image/png`, `image/jpeg`, `image/webp`, `image/gif`

The migration attempts to create/update this bucket and storage policies. If your Supabase project blocks bucket changes from SQL, create the bucket manually in the Supabase dashboard using the settings above, then keep the storage policies from the migration.

4. Enable email/password auth in Supabase Auth settings.
5. Add the app URL to Supabase Auth redirect URLs for local development and deployment.

## Local development

```bash
npm install
cp .env.example .env.local
# edit .env.local
npm run dev
```

Open http://localhost:3000.

Basic flow:

1. Sign up or log in.
2. Create a campaign from `/dashboard/new`.
3. Upload a preview image.
4. Open the generated `/c/[slug]` share link.
5. Confirm the click appears in dashboard totals.
6. Visit `/admin` with an email listed in `ADMIN_EMAILS` to disable or enable campaigns.

## Plan limits

Plan limits are defined in `lib/types.ts`:

- free: 3 campaigns, 250 clicks/month
- starter: 50 campaigns, 5,000 clicks/month
- pro: unlimited campaigns, 50,000 clicks/month

The MVP enforces campaign count limits on creation and assumes `free` unless a profile row contains another plan. Click/month limits are documented in the shared type but not yet enforced in the redirect route.

## Security notes

- Destination URLs are validated by `lib/url.ts`.
- Click IP addresses are salted and hashed before storage.
- Public campaign redirects only work for `active` campaigns.
- Admin disable/enable uses server-side service-role Supabase access after checking `ADMIN_EMAILS`.
