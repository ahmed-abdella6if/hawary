# AL HAWARY — Corporate Website & Admin Dashboard

**الهواري | خبرة منذ 1989** — Modern Irrigation Supplies & General Contracting.
Authorized distributor of **VANSAN** and **CAPRARI**, with a dedicated maintenance center.

- Public site: Arabic first (RTL, `/ar`) with an English version (LTR, `/en`)
- Admin dashboard: `/admin`. There is no public sign-up.
- Stack: Next.js 16 (App Router, Turbopack, React Compiler), React 19, Tailwind CSS v4, Supabase (Postgres, Auth, Storage), Recharts, Zod.

---

## 1. Project structure

```
supabase/
  schema.sql          tables, enums, triggers, RLS policies, storage buckets
  seed.sql            initial categories, brands, services, project categories
  patches/            changes for databases created before an update (run in order)
src/
  proxy.ts            locale redirect + /admin auth guard (Next 16 "proxy" = middleware)
  app/
    (site)/[lang]/    public pages: home, about, products, products/[slug], brands/[slug],
                      maintenance, services, warranty, projects, projects/[slug], contact
    (admin)/admin/    login, dashboard, leads, content, catalog CRUD, media, users, account
    api/leads/        lead submission + signed attachment upload URLs
    sitemap.ts, robots.ts
  components/         site, admin, forms, art (SVG placeholders), ui primitives
  lib/
    content-schema.ts every editable page section, its fields, and the default copy (AR/EN)
    entities.ts       CRUD configuration for products, categories, brands, services, projects
    data.ts           cached public data access (falls back to defaults when the DB is empty)
    leads.ts          server-side lead validation (zod)
    supabase/         browser, session, public (anon) and service-role clients
public/brand/         logo files extracted from the official logo (colors unchanged)
```

## 2. Supabase setup

Use a **new, dedicated** Supabase project. Do not reuse a project that belongs to another website.

1. Create the project at <https://supabase.com/dashboard>. The region **Frankfurt (eu-central-1)** is close to Egypt.
2. **SQL Editor**: run the whole of `supabase/schema.sql`, then `supabase/seed.sql`. Both are idempotent, so they are safe to run again.
   - A database created **before** an update also needs the files in `supabase/patches/`, run in number order (`001_…`, `002_…`). New installs don't need them.
   - The schema creates both storage buckets:
     - `media`: public, 10 MB limit, images only.
     - `lead-attachments`: private, 50 MB limit, images and videos.
3. **Authentication → Sign In / Providers**:
   - Turn **off** "Allow new users to sign up". Admins are created only by the owner.
   - Keep Email provider enabled.
4. **Authentication → URL Configuration**: set *Site URL* to your production domain.
5. **Create the first owner.**
   1. Go to Authentication → Users → **Add user**. Enter an email and a strong password, and tick *Auto Confirm User*.
   2. In the SQL Editor, run the following with your email:
      ```sql
      insert into public.admin_users (id, email, full_name, role)
      select id, email, 'Site Owner', 'owner' from auth.users where email = 'you@yourdomain.com'
      on conflict (id) do update set role = 'owner', is_active = true;
      ```
6. **Project Settings → API**: copy the project URL, the publishable/anon key and the service-role/secret key into your environment variables (see the next section).

### Security model

| Area | Who can read | Who can write |
|---|---|---|
| Products, brands, categories, services, projects, page content | Public: only published/visible rows | Admin roles, enforced by RLS |
| Contact info | Public: all columns except `notify_email` | `admin` and `owner` |
| Leads, notes, status history | Admins only | Website forms insert through the server (service role) after zod validation, honeypot, and rate limit. Admins can change only status/read flag. |
| `media` bucket | Public files | Admins |
| `lead-attachments` bucket | Admins only, via short-lived signed URLs | Visitors upload through one-time signed upload URLs issued by the server |

The **service-role key is used only on the server** (`src/lib/supabase/server.ts` imports `server-only`). It is never sent to the browser.

## 3. Environment variables

Copy `.env.example` to `.env.local` for development. In Vercel, add the same keys under Project → Settings → Environment Variables.

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | Production URL, no trailing slash. Used for canonical URLs, sitemap and Open Graph. |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Publishable/anon key. Safe in the browser because RLS protects the data. |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | **Server only.** Inserts leads, signs uploads, manages admin accounts. Never prefix with `NEXT_PUBLIC_`. |
| `LEAD_IP_SALT` | yes | Long random string. Visitor IPs are stored only as salted hashes, for rate limiting. |
| `RESEND_API_KEY` | optional | Enables e-mail alerts for new leads |
| `LEAD_NOTIFY_FROM` | optional | Verified sender, e.g. `AL HAWARY <no-reply@yourdomain.com>` |
| `LEAD_NOTIFY_TO` | optional | Fallback recipient. Normally set in Dashboard → Contact info → notification email. |

Without the Supabase variables the public site still renders from the built-in default content. The admin login shows a "not configured" notice.

## 4. Running locally

```powershell
npm install
```
```powershell
npm run dev
```
Open <http://localhost:3000>. You are redirected to `/ar` or `/en` based on browser language or your previous choice. The dashboard is at <http://localhost:3000/admin>.

```powershell
npm run build
```

## 5. Admin guide

Roles:

| Role | Can do |
|---|---|
| **owner** | Everything, plus managing admin accounts (create, deactivate, change role, reset password) |
| **admin** | All content, catalog, media, contact info and leads, including deleting leads |
| **editor** | Content, catalog, media and leads (status/notes). Cannot change contact info or users. |

What each area of the dashboard does:

- **Dashboard**: lead KPIs (today, 7/30 days, new and unread), leads per day, and breakdowns by type and status.
- **Leads**: one place for all four forms (general, quote, product, maintenance).
  - Filter by status, type, date range or text.
  - Act on a lead: change status (every change is logged with time and user), add internal notes, and call or WhatsApp the customer in one click.
  - View attachments through private signed links.
  - Export to CSV (opens correctly in Excel with Arabic).
  - The bell icon checks for new leads every 30 seconds and can show browser notifications.
  - Duplicate submissions are blocked by a per-submission key, and repeat spam by a per-IP limit of 5 submissions per 10 minutes.
- **Website content**: home page text and images, company information (About), maintenance information, warranty, contact details and the services list. Headers of the other pages are under «عناوين الصفحات الأخرى». English text is optional; the Arabic is used when it's empty.
  - Sections can be shown or hidden.
  - Home sections can be reordered.
  - "Reset" restores the default text.
- **Products**: name, one image, short description, one of the five categories (motors & pumps, cables, solar energy, spare parts, agricultural machinery) and an optional brand. No prices: every product page has a «اطلب عرض سعر» button.
- **Brands**: name, logo, short description, and an «authorized distributor» switch. Turn it on only where that is confirmed (VANSAN and CAPRARI); other brands show as «we supply spare parts».
- **Projects**: name, main image, extra photos, description, type, location and year.
- Web addresses (slugs) are created automatically.
- Images are uploaded straight from each form and converted to WebP in the browser (maximum edge 2400 px). The full media library is still available at `/admin/media`, and the category and project-type lists at `/admin/product_categories` and `/admin/project_categories`, but they are not in the menu.
- **Contact info**: phones, WhatsApp, email, both addresses, Google Maps link or embed, working hours, social links, and the notification email.

Content changes appear on the public site immediately. Pages are revalidated on save, with a 5-minute ISR fallback.

### Content still needed from the company
- **Real photos** of the company, maintenance center and completed projects. Until uploaded, pages show neutral line-art illustrations rather than stock photos presented as company work.
- **Official VANSAN and CAPRARI logos**: upload them in Catalog → Brands. A text wordmark is shown until then.
- **Products**: catalog pages show a "contact us" state until products are added.
- **Projects**: only add real, completed projects. "Show client name" is off by default.
- **Contact info**: phones, WhatsApp, addresses, map, hours and socials.
- The official logo wordmark reads **"El Hawary"**, while site text uses **"AL HAWARY"** as in the brief. Confirm which spelling the company prefers.

## 6. Deployment (Vercel)

1. Push the project to a Git repository (GitHub, GitLab or Bitbucket).
2. In Vercel, select **Add New → Project** and import the repository. The framework is detected as Next.js; keep the default settings.
3. Add the environment variables from section 3 for Production and Preview.
4. Deploy, then add the custom domain under Project → Domains.
5. Update `NEXT_PUBLIC_SITE_URL` and Supabase *Site URL* to the final domain, then redeploy.
6. Submit `https://yourdomain.com/sitemap.xml` in Google Search Console.

The app runs on any Node.js 20+ host with `npm run build && npm start`.

### Optional: e-mail alerts
1. Create a Resend account and verify your sending domain.
2. Set `RESEND_API_KEY` and `LEAD_NOTIFY_FROM`.
3. Set the recipient in Dashboard → Contact info → notification email.

E-mails are sent after the response, so a mail failure never blocks a lead.

### Optional: maintenance housekeeping
- Visitors upload attachments to `lead-attachments/pending/<key>/` before submitting the form. Files from forms that were never submitted stay there. You can delete files older than a few days from the Storage UI, or with a scheduled Supabase function.
- Replacing an image keeps its URL. The CDN may serve the old version for up to 1 hour.
- Upload-URL requests are validated (type, size, count) but not rate-limited separately. Add a WAF or Vercel firewall rule if abuse appears.

## 7. Testing checklist

**Public site**
- [ ] `/` redirects to `/ar` (or `/en` for English browsers). The language switch keeps the current page.
- [ ] Every page works in AR (RTL) and EN (LTR): Home, About, Products, product detail, VANSAN, CAPRARI, Maintenance, Services, Warranty, Projects (filter + detail), Contact.
- [ ] Mobile (375 px), tablet and desktop: no horizontal scroll. The mobile menu opens and closes, and closes after navigation.
- [ ] Floating WhatsApp button opens the right number.
- [ ] Phone and email links work. Google Map shows on Contact.
- [ ] No prices are shown anywhere. "Request a quote" buttons prefill the product.
- [ ] Hidden sections and unpublished items do not appear.

**Forms and leads**
- [ ] Each form (general, quote, product inquiry, maintenance) shows inline errors for empty required fields and an invalid phone number.
- [ ] A valid submission shows a success message with a reference number, and the lead appears in `/admin/leads`.
- [ ] Maintenance form: images up to 10 MB and videos up to 50 MB (maximum 3 files) upload and are viewable in the lead. Wrong types and oversized files are rejected.
- [ ] Double-clicking submit creates only one lead. The 6th submission from the same IP within 10 minutes is rejected.
- [ ] Optional: the notification e-mail arrives.

**Admin**
- [ ] `/admin` without login redirects to `/admin/login`. A non-admin account cannot enter.
- [ ] Status change is logged in history. Notes can be added and deleted. CSV export opens in Excel with Arabic.
- [ ] Create, edit, hide and delete a product, brand, service and project, and confirm each change on the public site.
- [ ] Edit a home section, reorder the home page and reset a section.
- [ ] Upload, replace and delete media. Deleting media that is in use shows a warning.
- [ ] Editor role cannot open Contact info or Users. Owner can create and deactivate admins.

**SEO and quality**
- [ ] `/sitemap.xml` and `/robots.txt` are correct. `/admin` is `noindex`.
- [ ] Each page has its own title, description, canonical URL, hreflang alternates and Open Graph image.
- [ ] JSON-LD validates in Google's Rich Results Test.
- [ ] Lighthouse scores for Performance, Accessibility, Best Practices and SEO are good on mobile.
