# THE UNKNOWN — e-commerce starter

Dark streetwear storefront starter for Tunisia (TND), built with Next.js + Supabase.

## Included
- Responsive dark storefront landing page and sample collection cards
- Admin control-room visual preview
- PostgreSQL schema for products, size/color variants, stock, orders and order items
- Row-level security baseline and environment variable template

## Run locally
1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill the Supabase project URL + anon key.
4. Run `npm run dev` and open http://localhost:3000.

## Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/migrations/001_initial_schema.sql`.
3. Create the owner account through Supabase Auth.
4. Insert/update the owner's `profiles` row with `role = 'admin'` using the Supabase SQL editor.
5. Keep service-role and payment secrets only in server-side environment variables.

## Important production work still required
This is a starter scaffold, not a finished or audited production store. Before accepting real orders:
- Implement server-side checkout with atomic stock reservation (row locks / transaction), server-calculated prices, validation and idempotency.
- Implement authenticated admin routes and server-side role checks; never rely on hiding the admin link.
- Add image storage, product CRUD, cart persistence, order confirmation and customer notifications.
- Integrate a Tunisian payment provider (e.g. Konnect or Flouci) using its current merchant API and signed webhook verification. Do not mark an online order paid based on a browser redirect.
- Configure shipping fees, return policy, privacy policy, legal business details and backups.
- Test stock races, payment failure, refunds, cancellation and access-control policies.
- Add real product photos, sizes, colors and prices.

## Security
Never commit `.env.local`. Never expose `SUPABASE_SERVICE_ROLE_KEY`, payment API keys, or webhook secrets to the browser. The current `/admin` route is only a visual preview and MUST NOT be used to manage real customer data until authentication and authorization are implemented.
