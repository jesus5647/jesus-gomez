# SUEXPRESS

SUEXPRESS is a Spanish-language, interactive mockup for a bus ticket marketplace connecting Colombia and Venezuela. There are no live schedules, identity services, payment integrations, or persistent bookings.

## Architecture

- `src/routes/__root.tsx` is the TanStack Start document shell and owns the site metadata. `src/routes/index.tsx` renders the only route and coordinates search, results, operator browsing, and dialogs.
- `src/components/booking-search.tsx` contains the search fields and route preview. `src/components/trip-results.tsx` renders comparison filters and itineraries. `src/components/ticket-flow.tsx` owns seat selection, simulated checkout, and printable QR tickets.
- `src/lib/trips.ts` contains the example catalog, corridor composition, price formatting, and time calculations. Journey times are elapsed minutes relative to the departure date and the origin's clock. Display times apply the destination's local offset; duration does not.
- `src/styles.css` defines the shared theme and `src/suexpress.css` covers the responsive mockup. Use the Radix-based primitives in `src/components/ui/` for overlays and keep keyboard focus visible.
- `public/img/` holds the artwork. The brand mark comes from the original design reference; the landscape illustrations are served via Netlify Image CDN.

Use strict TypeScript and `@/` imports for app modules. Keep pricing in the original currency rather than summing or converting COP and USD. Keep visible UI copy in Spanish and label all itineraries, rates and tickets as demonstrations rather than live inventory. Do not read browser APIs during SSR. The router plugin generates `src/routeTree.gen.ts`; do not edit it manually.

Netlify installs dependencies from the pnpm lockfile and builds the TanStack Start application. For local development that includes the image CDN, use `netlify dev --port 8889`.
