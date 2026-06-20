# QueueFlow

QueueFlow is a Next.js, TypeScript, and Tailwind CSS halal dining ecosystem
and customer acquisition platform for Japan. It connects Muslim residents and
tourists with halal restaurants and integrates with restaurant systems rather
than positioning itself as a replacement restaurant management platform.

Users can browse halal restaurants, filter by cuisine, view complete
restaurant-specific menus, check live queue length, see seat availability,
reserve tables, join virtual queues, and compare AI wait-time predictions. The
app is Supabase-ready, with Demo Mode available for live presentations without
requiring changing restaurant activity.

QueueFlow also includes a Smart Queue Timing demo. Restaurant detail pages
compare current wait time, mock travel time, queue position, and seating pace
to recommend whether a customer should join now, join later, or travel first.
After joining, the queue dashboard displays deterministic in-app arrival
notifications such as "Start heading now", "You are next", or "Risk of
missing your turn". No push notification provider is required for this demo.

## Tech Stack

- Next.js app router
- TypeScript
- Tailwind CSS
- Supabase Auth
- Reusable UI components: Navbar, Button, Card, Badge, Layout

## Current Routes

- `/` - QueueFlow homepage
- `/restaurants` - all restaurant listings
- `/categories` - cuisine-first discovery and matching restaurants
- `/restaurants/saffron-lane-grill` - sample restaurant details
- `/restaurants/noor-table` - sample restaurant details
- `/restaurants/tandoor-station` - sample restaurant details
- `/queue/[entryId]` - customer queue status dashboard
- `/reservations` - customer reservation dashboard
- `/staff` - restaurant staff dashboard
- `/staff/demo` - public, mock-only interactive restaurant staff presentation
- `/staff/insights` - branch demand, wait-time, and utilization insights
- `/for-restaurants` - restaurant integration and onboarding overview
- `/for-restaurants/success-demo` - restaurant success and investor demo dashboard
- `/for-restaurants/integration-demo` - three-path restaurant integration walkthrough
- `/auth/login` - customer and staff login
- `/auth/signup` - customer signup
- `/onboarding/restaurant` - restaurant owner onboarding

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Fill in the required variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Required Environment Variables

QueueFlow uses the same public Supabase variables locally and on Vercel:

- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon/publishable API key. This
  value is intentionally public and is safe only when RLS remains enabled.
- `NEXT_PUBLIC_APP_URL` - public application origin used for invitation links.

Never add a Supabase service-role key to a `NEXT_PUBLIC_*` variable or to
browser code. QueueFlow does not require a service-role key at runtime.
`.env.local` is ignored by Git and must remain local. On Vercel, configure the
three variables separately for Production, Preview, and Development.

## Authentication Roles

QueueFlow supports four roles:

- `customer`
- `restaurant_owner`
- `restaurant_staff`
- `admin`

Public signup creates customer accounts only. Staff and admin access should be
assigned in Supabase through trusted admin workflows. Use `app_metadata.role`
for app-level access and `branch_memberships` as the source of truth for
restaurant-level access. A restaurant owner, manager, or staff member can only
manage branches where they have a membership row.

## Restaurant Onboarding

Restaurant owners can create their first workspace at `/onboarding/restaurant`.
The onboarding flow creates a restaurant organization, first branch, owner
branch membership, opening hours, basic tables, an opening menu, live queue
record, optional pending staff invitation, and activity log records.

Restaurant onboarding classifies partners as fully integrated, partially
digital, or traditional. Fully integrated partners keep their POS, queue, and
reservation systems. Partially digital partners can add only missing
customer-facing visibility. Traditional partners can use lightweight digital
onboarding and basic QueueFlow tools.

Staff invitations are branch-scoped, expire after seven days, and store only a
SHA-256 token digest. Acceptance requires a logged-in account with the invited
email, is single-use, and cannot overwrite an existing branch membership.

## Queue Joining

Queue joining uses the `join_queue_atomic` Postgres RPC. The function locks the
branch live queue row, assigns the next queue position in the database, prevents
duplicate active queue entries for the same signed-in customer, inserts the
queue entry, updates `live_queue.current_queue_length`, and writes a
`queue_joined` activity log.

Reservation creation and customer queue cancellation also use controlled
Postgres RPCs. These functions create notifications, analytics, and attribution
records inside the same trusted database operation rather than accepting those
signals directly from the browser.

## Security Model

- Supabase access tokens are stored in secure, HTTP-only cookies.
- Authentication is accepted only after Supabase verifies the access token;
  cached identity or role cookies are not trusted.
- Public restaurant discovery uses a redacted database view.
- Customer reservations, queue entries, notifications, and profiles are
  owner-scoped by RLS.
- Staff access requires a valid `branch_memberships` row and all operational
  writes remain branch-scoped.
- Customer-created analytics, completed-visit, commission, and attribution
  mutations are blocked. Trusted RPCs or authorized branch staff create them.
- Invitation tokens use cryptographically secure random values and are stored
  as hashes.

## Realtime Updates

QueueFlow subscribes to Supabase Realtime changes for:

- `live_queue`
- `queue_entries`
- `reservations`
- `reservation_tables`
- `tables`

Apply the Supabase migration so these tables are added to the
`supabase_realtime` publication. Pages refresh automatically when subscribed
rows change; no manual browser refresh is required.

## Demo Mode

Demo Mode is controlled by the in-app toggle and stored in a cookie. When enabled,
QueueFlow uses an in-memory demo data service that generates realistic queue,
seat, and reservation activity at runtime. This works on Vercel and does not
depend on local files or persistent server memory.

## Restaurant Demo Modes

QueueFlow includes two public, presentation-focused restaurant demos that do
not modify Supabase data and do not replace the existing customer Demo Mode.

- `/for-restaurants/success-demo` simulates a busy restaurant day with
  attributable customer flow, queue retention, queue intelligence,
  reservation performance, table utilization, AI business insights, a
  lost-customer recovery funnel, and an investor impact summary. It does not
  claim revenue, profit, sales, or inventory metrics without a future POS
  integration.
- `/for-restaurants/integration-demo` explains how QueueFlow works with an
  fully integrated partner, a partially digital partner, or a traditional
  partner. It includes realistic event flows, setup comparison, and the shared
  data-to-customer update timeline.

## Business Model and Trust

QueueFlow does not require a mandatory monthly subscription. The architecture
supports future customer-acquisition commissions, fixed completed-visit fees,
quality-gated featured listings, tourism partnerships, and optional integration
or digital-onboarding services.

Attribution tables track referral source, customer source, queue joins,
reservation creation, and completed visits. Tourism partners can represent
hotels, travel agencies, Muslim tourism organizations, mosques, and community
groups. Commission rules and events are future-ready and remain inactive until
a commercial agreement exists.

QueueFlow Verified eligibility can consider halal verification, ratings,
customer satisfaction, queue reliability, queue accuracy, and operational data
quality. Sponsored restaurants are clearly labeled. Ranking uses quality and
trust signals first, with only a limited sponsorship bonus for eligible
restaurants.

## Vercel Deployment Checklist

1. Create a Supabase project.
2. Run the SQL migrations in `supabase/migrations`.
3. Run the seed data in `supabase/seed.sql` if you want the included sample restaurants.
4. Enable Supabase email/password authentication.
5. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `NEXT_PUBLIC_APP_URL` in Vercel project environment variables.
6. Assign staff and admin users through trusted Supabase admin workflows using `app_metadata.role`.
7. Create `branch_memberships` rows for each restaurant owner, manager, and staff user.
8. Confirm `join_queue_atomic`, `cancel_queue_entry`, and
   `create_reservation_atomic` exist after running migrations.
9. Confirm the realtime publication includes `live_queue`, `queue_entries`, `reservations`, `reservation_tables`, and `tables`.
10. Deploy with `npm run build` as the production build command.
11. Smoke test `/`, `/restaurants`, `/restaurants/saffron-lane-grill`, `/queue/[entryId]`, `/reservations`, `/staff`, `/auth/login`, `/auth/signup`, and `/onboarding/restaurant`.
12. Turn on Demo Mode from the app and verify restaurant queue, seat, and reservation activity updates during a presentation.

Protected routes are expected to redirect when the user is not authorized:

- `/queue/[entryId]` and `/reservations` require a signed-in customer.
- `/staff` requires an elevated app role or an authenticated, branch-scoped
  membership created through a valid staff invitation.
