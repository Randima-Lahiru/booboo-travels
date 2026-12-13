@AGENTS.md

# BooBoo Travels: project rules

Source of truth for the design: the approved prototype canvas (Claude artifact "BooBoo Travels — Website Design", page "BooBoo Travels"). Match its layout, copy tone and interactions when building pages.

## Architecture (do not change without asking)

- Next.js 16 **static export** (`output: "export"`, `trailingSlash: true`) deployed to Cloudflare Pages.
  - No server actions, middleware/proxy, API routes, cookies, ISR, `next/image` optimisation, Cache Components or Partial Prefetching.
  - Every dynamic route needs `generateStaticParams` returning at least one entry, plus `dynamicParams = false`.
- Public pages are Server Components that read content via `src/lib/content.ts` at build time and render a view from `src/components/views/`. Views take `content` as props, import no server-only code, and are reused by the admin preview (`/admin/preview/`): keep them that way.
- All public copy, colours and fonts are admin-editable: new text goes in `src/lib/pages.ts` (default) + `src/lib/admin/pageSchemas.ts` (field), never hard-coded in a view; new colours become a token in `globals.css` + `src/lib/theme.ts`. No hex colours in public components.
- The admin (`src/app/admin`) is client-only and talks to Supabase with the browser client; security comes from RLS in `supabase/migrations`.
- "Publish" = `publish-site` Edge Function → Cloudflare deploy hook. Content changes go live only after a rebuild.
- Hosting and database must stay on free plans (this is an unpaid project for a friend).

## Conventions

- Schema changes: add a new file in `supabase/migrations/` (never edit an applied one), update `src/lib/types.ts`, the seed (`src/content/seed.ts`), and re-run `npm run db:seed:generate`.
- Every new table needs RLS enabled, explicit policies and explicit GRANTs (see the init migration).
- Client components must not import `@/lib/content` (it pulls the seed into the bundle). Use `@/lib/format` for helpers.
- Styling: Tailwind v4 tokens in `src/app/globals.css` (`ink`, `porcelain`, `stone`, `sand`, `gold`, `gold-text`, `coral`, `mute`) and the shared classes `wrap`, `section`, `eyebrow`, `display-1/2/3`, `lede`, `btn`, `btn-solid`, `btn-light`, `btn-ghost`, `field`, `chip`. Fonts: Bodoni Moda (display), Jost (body). Coral is used sparingly.
- Accessibility: real buttons/links, labels on every input, 44px touch targets, visible focus, alt text.
- Placeholders (guide name, contacts, licence, review scores, sample reviews, prices) are marked with `PLACEHOLDER`, `*` or `is_sample`; never present them as real.

## Commands

`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm run db:seed:generate` · `npm run db:push`
