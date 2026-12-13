# BooBoo Travels website

Private tours of Sri Lanka from Kandy. Public website plus an admin site for editing everything, built to run on free plans.

| Part | Service | Cost |
| --- | --- | --- |
| Website hosting, CDN, HTTPS, DNS | Cloudflare Pages | Free |
| Database, admin sign-in, photo storage | Supabase | Free plan |
| Inquiry emails | Resend | Free tier |
| Keep-alive + weekly backups | GitHub Actions | Free |
| Domain | Cloudflare Registrar | ~US$10–11 / year |

## How it works

```
Visitors ─► Cloudflare Pages ─► static HTML built from Supabase at deploy time
                 ▲
                 │  deploy hook (rebuild, ~1–2 min)
Admin (/admin) ──┴─ "Publish" ─► Supabase Edge Function publish-site
      │
      └─ reads/writes Supabase directly (RLS: only users in admin_users)

Website forms ─► insert into inquiries (visitors can only INSERT)
                 └─ Database webhook ─► Edge Function notify-inquiry ─► email via Resend
```

- **Next.js 16 static export** (`output: "export"`): every public page is prerendered, so the site is fast and keeps working even if Supabase is briefly paused. There is no Next.js server: no server actions, middleware or API routes.
- **Admin** is a client-side app under `/admin`, signed in with Supabase Auth. Row Level Security in the database decides what each user can do.
- **Content** loads through `src/lib/content.ts`. Without Supabase env vars it falls back to `src/content/seed.ts`, so you can work on the site before the database exists.

## Local development

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000 (uses seed content until Supabase is configured)
npm run build        # static export into out/
npm run lint && npm run typecheck
```

## First-time setup

Do the phases in order. Phases 1–3 need no domain and no money; phase 4 needs the domain.

### Phase 1: Supabase project (about 20 minutes)

**1.1 Create the account and project**

1. Sign up at [supabase.com](https://supabase.com) (GitHub sign-in is easiest). The free plan needs no card.
2. **New project**:
   - Organization: create one, Free plan.
   - Name: `booboo-travels`.
   - Database password: click **Generate**, then save it in a password manager. You need it in step 1.2 and for backups.
   - Region: **Mumbai (ap-south-1)**, the closest to Sri Lanka.
   - Security options: keep **Data API** enabled. "Automatically expose new tables" can stay off, because the migration grants access explicitly.
3. Wait for the project to finish starting (1–2 minutes).
4. Copy the **project ref** from the URL: `supabase.com/dashboard/project/<project-ref>`.

**1.2 Create the tables and load the content** (from this folder)

```bash
npx supabase login                                  # opens the browser once
npx supabase link --project-ref <project-ref>       # asks for the database password
npx supabase db push --remote --include-seed        # creates tables, RLS, the media bucket, then loads seed.sql
                                                    # (without --remote the CLI targets a local Docker database)
```

Check it in **Table Editor**: `tours` should have 9 rows and `destinations` 12. Running the push again is safe: the seed only fills empty tables.

If the seed did not load, open **SQL Editor**, paste the contents of `supabase/seed.sql` and click **Run**. After editing `src/content/seed.ts`, regenerate it with `npm run db:seed:generate`.

**1.3 Authentication settings**

1. **Authentication → Sign In / Providers**: Email stays enabled. Turn **off** "Allow new users to sign up" and save. Only accounts you create can sign in.
2. **Authentication → URL Configuration**: for now
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/admin/reset/`

   You change these in phase 4 when the domain is live.

**1.4 Create the admin accounts**

Supabase's built-in email only sends to members of your Supabase organization, at most 2 emails an hour. So don't use "Invite user" for your friend yet. Create the account with a password instead:

1. **Authentication → Users → Add user → Create new user**: the owner's email, a strong temporary password, and tick **Auto Confirm User**. Do the same for yourself if you want admin access.
2. **SQL Editor**, run (with the real email):
   ```sql
   insert into public.admin_users (user_id, email)
   select id, email from auth.users where email = 'owner@example.com';
   ```
   An account that is not in `admin_users` can sign in but sees "no access" and can change nothing.
3. Where inquiry emails should go (until the admin Settings screen exists):
   ```sql
   update public.admin_settings
   set notify_email = 'owner@example.com', notify_enabled = true
   where id = 1;
   ```

Share the temporary password with your friend privately. "Forgot password" emails start working for them after phase 4.3.

**1.5 Connect the website**

**Project Settings → API Keys**: copy the **Project URL** and the **publishable key** (`sb_publishable_…`; the legacy `anon` key also works). Never copy the **secret** or `service_role` key into this project.

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**1.6 Test it**

```bash
npm run dev
```

- `http://localhost:3000/` shows the content now coming from Supabase.
- `http://localhost:3000/admin/login/`: sign in with the account from 1.4. You should reach the dashboard.
- Send the contact form on `/contact/`. It appears in the admin inbox and in **Table Editor → inquiries**.
- The **Publish** button fails until phase 3. That is expected.

### Phase 2: GitHub and Cloudflare Pages (about 20 minutes)

1. Create a **private** GitHub repository (backups contain guests' details) and push this project:
   ```bash
   git init && git add -A && git commit -m "Initial site"
   git branch -M main
   git remote add origin git@github.com:<you>/booboo-travels.git
   git push -u origin main
   ```
   `.env.local` is git-ignored. Check that `git status` never lists it.
2. Sign up at [dash.cloudflare.com](https://dash.cloudflare.com) (free). **Workers & Pages → Create → Pages → Connect to Git**, authorise GitHub and pick the repo.
   - Framework preset: None
   - Build command: `npm run build`
   - Build output directory: `out`
   - Environment variables (Production **and** Preview): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (the `*.pages.dev` address until the domain exists), `NODE_VERSION=20`
3. **Save and Deploy**. After 1–2 minutes the site is live at `https://<name>.pages.dev`.
4. **Settings → Builds → Deploy hooks → Add**: name `admin-publish`, branch `main`. Copy the URL and keep it private: anyone with it can trigger builds.
5. In Supabase **Authentication → URL Configuration**, add `https://<name>.pages.dev/admin/reset/` to Redirect URLs.

### Phase 3: Publish button (about 10 minutes)

```bash
npx supabase functions deploy publish-site
npx supabase secrets set CLOUDFLARE_DEPLOY_HOOK_URL="<deploy hook URL from 2.4>"
```

Test it: sign in to `https://<name>.pages.dev/admin/`, change something in **Table Editor** (for example a tour's `summary`), click **Publish**, and after 1–2 minutes the live site shows the change. Cloudflare's **Deployments** tab shows each build. Publish is throttled to once a minute.

### Phase 4: Domain and email (when the domain is bought)

**4.1 Domain**

1. Buy the domain in Cloudflare (**Domain Registration → Register Domains**). Your friend pays; it is roughly US$10–11 a year for a `.com`.
2. Pages project → **Custom domains → Set up a custom domain**: add `www.your-domain.com`, then the bare domain and redirect it to `www` with a Redirect Rule.
3. Change `NEXT_PUBLIC_SITE_URL` in Cloudflare Pages to `https://www.your-domain.com`, then redeploy.
4. Supabase **Authentication → URL Configuration**: Site URL `https://www.your-domain.com`, and add `https://www.your-domain.com/admin/reset/` to Redirect URLs.

**4.2 Receiving email (free)**

Cloudflare **Email → Email Routing**: forward `hello@your-domain.com` to the owner's Gmail. Then put that address in the site settings.

**4.3 Sending email with Resend (free: 3,000 a month, 100 a day)**

1. Sign up at [resend.com](https://resend.com) → **Domains → Add domain** (use a subdomain such as `mail.your-domain.com`). Resend can add the DNS records to Cloudflare for you; wait until it shows *Verified*.
2. **API Keys → Create**, permission "Sending access".
3. **Admin login emails** (password reset, invites): Supabase **Authentication → Emails → SMTP Settings → Enable custom SMTP**:
   - Host `smtp.resend.com`, port `465`, username `resend`, password: the Resend API key
   - Sender email `no-reply@mail.your-domain.com`, sender name `BooBoo Travels`

   Then **Authentication → Rate Limits**: raise the email limit (for example to 30 an hour). Now "Forgot password" works for your friend.

**4.4 Inquiry notification emails**

```bash
npx supabase functions deploy notify-inquiry
npx supabase secrets set WEBHOOK_SECRET="$(openssl rand -hex 32)"
npx supabase secrets set RESEND_API_KEY="re_..." NOTIFY_FROM="BooBoo Travels <inquiries@mail.your-domain.com>"
npx supabase secrets list            # check that the names are there (values stay hidden)
```

Copy the `WEBHOOK_SECRET` value before it scrolls away. If you lose it, set a new one and update the webhook.

Then **Database → Webhooks** (under **Integrations** in newer dashboards; enable webhooks if asked) → **Create a new hook**:
- Name `notify_inquiry`, table `inquiries`, event **Insert**
- Type **Supabase Edge Functions**, function `notify-inquiry`, method POST
- HTTP header: `x-webhook-secret` = the `WEBHOOK_SECRET` value

Test it with the contact form on the live site: the owner should get an email within seconds, and **Reply** goes to the guest. If not, check **Edge Functions → notify-inquiry → Logs**.

### Phase 5: Keep-alive and backups (GitHub Actions, 5 minutes)

A free Supabase project pauses after 7 days without activity. The live site keeps working while it is paused, because it is static, but the forms, the admin and Publish stop until someone restores it in the dashboard.

GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Value | Used by |
| --- | --- | --- |
| `SUPABASE_URL` | the Project URL | `supabase-keepalive.yml`: one small read on Mondays and Thursdays |
| `SUPABASE_ANON_KEY` | the publishable key | same |
| `SUPABASE_DB_URL` | **Connect → Session pooler** connection string, with the database password filled in | `supabase-backup.yml`: weekly dump, kept 90 days |

Use the **Session pooler** string, not "Direct connection": GitHub runners use IPv4 and the free direct connection is IPv6 only.

Then **Actions** tab → open each workflow → **Run workflow** once to check that it is green. Backups are under each run's **Artifacts**.

### Free-plan limits to keep in mind

| Limit | Free amount | Why it is fine here |
| --- | --- | --- |
| Database | 500 MB | text content and inquiries are tiny |
| Storage | 1 GB | upload photos as resized WebP (about 200–400 KB each) |
| Egress | 5 GB / month | visitors load pages from Cloudflare, not Supabase |
| Edge Functions | 500,000 calls / month | one call per Publish or inquiry |
| Cloudflare Pages | 500 builds / month | only Publish and git pushes trigger builds |

## Using the admin

Sign in at `/admin/`. The sidebar groups every part of the website:

| Screen | What it edits |
| --- | --- |
| **Dashboard & inquiries** | Inquiry inbox, and a list of what has been saved since the last Publish |
| **All website sections** | Index of every page and shared area, each with Edit and Preview |
| **Homepage** | Banner (photo or video), figures strip, guide, every section heading, the "Why travel with us" reasons, and the order and visibility of the sections |
| **Pages** (About, Tours, Tour pages, Destinations, Destination pages, Custom tour, Gallery, Contact) | Banner photo and text, section headings, labels, buttons and SEO of each page. About also has optional Values and Timeline lists |
| **Header, menu & footer** | Menu links (add, hide, reorder), header button, footer columns and links, WhatsApp chat text |
| **Inquiry forms** | Field labels, interest choices, length-of-stay options, buttons, success and error messages |
| **Tours, Destinations, Experiences, Reviews, FAQs, Gallery** | Add, edit, duplicate, delete, reorder, publish/unpublish and "show on homepage" |
| **Media library** | Upload photos (resized to WebP in the browser), reuse and delete them |
| **Theme & colours** | Font colours (headings, text, labels, on light and dark backgrounds), brand and background colours, line colours, heading and body fonts. Shows a live sample and warns about hard-to-read colour pairs |
| **Settings** | Business name, logo, contact details, licence, homepage SEO, and where inquiry emails go |

Every screen works the same way:

1. **Edit**, then **Save**. Each save is read back from the database and the screen says "Saved and checked against the database", or lists any field that came back different. Leaving with unsaved changes asks first.
2. **Preview** (`/admin/preview/`) shows the real website pages built from what is saved now, with the saved colours, before anything goes live. Links inside the preview stay in the preview; forms don't send. Tick "Include drafts" to see unpublished tours, destinations and other items.
3. **Publish changes** rebuilds the live site (about 1–2 minutes). The dashboard shows what is waiting to be published.

**Banner videos.** Every banner (homepage, each page, each tour and destination) takes a photo and, optionally, a background video (MP4/WebM, up to 20 MB). The photo is shown first, is the video's poster, and is all that visitors see if they turn off motion or use data saver; a pause button is always shown. `public/media/hero-sample.mp4` is a sample made from the prototype photos (so the same Wikimedia credits apply) and is set on the homepage by the `hero_video` migration. Keep videos short and small (10–20 s, under 8 MB): uploaded videos are served from Supabase Storage, and the free plan allows 5 GB of downloads a month, so a 4 MB video covers roughly 1,000 homepage visits. For a busy site, put the video in `public/media/` instead (served free by Cloudflare) and enter its `/media/…` path.

In titles, words wrapped in `_underscores_` are shown in italics. Page text that has never been changed comes from the defaults in `src/lib/pages.ts`; "Reset to default" on a section brings them back. Theme colours that are never changed come from `src/lib/theme.ts`.

## Project structure

```
src/app/(site)/        public pages (home, about, tours, tours/[slug], destinations, destinations/[slug], custom-tour, gallery, contact)
src/app/admin/         admin app: dashboard, homepage, pages/[key], tours, destinations, experiences,
                       reviews, faqs, gallery, media, theme, settings, preview, login, reset
src/components/views/  one view per public page; used by the public pages AND the admin preview
src/components/site/   header, footer, hero, cards, forms, FAQ, WhatsApp button, theme <style>
src/components/admin/  admin shell, form engine (Fields), SectionEditor, CollectionEditor, media picker
src/content/seed.ts    starting content from the approved prototype
src/lib/               content loader, Supabase clients, types, helpers
src/lib/pages.ts       editable page copy: keys and defaults (public.page_content)
src/lib/theme.ts       editable colours and fonts: keys and defaults (public.theme)
src/lib/admin/         admin schemas: which fields each screen edits (pageSchemas.ts, collections.ts)
supabase/migrations/   database schema, RLS policies, storage bucket
supabase/functions/    publish-site, notify-inquiry (Deno)
scripts/               generate-seed.ts
public/media/          prototype photos (Wikimedia Commons, CC BY / CC BY-SA; replace with own photos)
```

## Before launch

- Replace every placeholder: guide name, phone, WhatsApp, email, licence number, review scores (`*`), sample reviews, prices.
- Replace the Wikimedia photos with BooBoo Travels' own photography, or keep the credits visible.
- Add the guide's portrait in the admin.
- Add photos of the guide with guests (gallery category "With our guests", shown on the About page). Only use photos the guests have agreed to share.

## Next steps

- Match each public page fully to the prototype: tour filters, destination month picker, gallery lightbox, 4-step custom tour planner.
- At build time, copy photos from Supabase Storage into the site so visitors load them from Cloudflare, not Supabase (saves free-plan egress).
- Optional: Cloudflare Turnstile on forms if spam appears.
