# DUSK 2.0

A React + TypeScript nightlife discovery preview for Las Vegas, Atlantic City, and New York City, built with Vite. Includes Discover, Map, and Saved destinations with shared city/search/category filters, device-local saved spots, venue detail dialogs, and an optional Google Maps JavaScript venue map. Phones use a fixed, safe-area-aware bottom bar and compact cards; desktop keeps a spacious layout.

All venues, offers, hours, and map coordinates are fictional. Offers are non-redeemable previews pending local regulatory approval and venue confirmation. No purchase, booking, payment, or redemption is implemented. Content is intended for adults 21+.

## Preview in your existing GitHub Codespace

From the repository terminal (save any unrelated local edits before switching branches):

```sh
git fetch origin
git switch feat/dusk-nightlife-app
git pull --ff-only
npm ci
cp -n .env.example .env.local
npm run dev -- --port 5173 --strictPort
```

Use Node.js 22.12 or newer for this checkout. In the Codespace **Ports** panel, open port **5173** in your browser. Keep the forwarded port private. The app works immediately without a Maps key: choose **Map** to see the explanatory fallback above the working venue list.

To test the actual map, set `VITE_GOOGLE_MAPS_API_KEY` in your untracked `.env.local` using an existing appropriately restricted Google Maps browser key, then restart Vite. Never put a key into a tracked file, PR comment, or chat. See [Maps setup and cost controls](docs/google-maps.md) before using a key. Vite browser keys are visible in the browser bundle, so restrictions are essential; `.env.local` prevents accidental source commits, not browser exposure.

## Mobile app navigation

The three navigation links are **Discover**, **Map**, and **Saved**. They use `#discover`, `#map`, and `#saved` destinations, support direct links and browser back/forward, and keep the selected market, search, and category while moving between screens. A repeated tap on the active destination returns to the top without adding a history entry. The selected market persists locally using a stable market ID, with Las Vegas as the initial default. Search/category state stays in memory and resets on a full reload; saved deal IDs retain the existing `dusk-saved` local-storage format.

On phones (below 768px), the logo and market selector stay in a compact sticky header, and the large hero is replaced with a short $1 Drinks introduction. Search, category buttons, and compact cards come first. Navigation icons have text labels and `aria-current`; tap targets are at least 44px. The bottom bar and page padding include iPhone safe-area space, with `viewport-fit=cover`. Saved has a useful empty state and a Back to Discover action. The Map destination keeps the list fallback and offers an optional **Saved only** marker filter.

See [Las Vegas demo data and Windows/emulator checks](docs/las-vegas-demo.md) for the seven fictional Vegas venues, representative coordinate sources, and update instructions.

## Native prototypes

The Android Studio and Xcode projects bundle the existing web app with Capacitor 8.6.2. Use the [native prototype instructions](docs/native-prototype.md) for platform setup, local installs, the temporary app ID, and the device checklist. The web development and build commands still run independently.

## Development checks

```sh
npm test
npm run build
```

The build writes `dist/`. Tests use Vitest, React Testing Library, and a mocked Google Maps SDK: no billable map calls, Places lookups, or Geocoding calls. GitHub Actions runs the build, unit tests, and Chromium layout tests for pull requests. To run the browser checks yourself:

```sh
npx playwright install chromium
npm run test:e2e
```

The runner uses `/usr/bin/chromium` when present, otherwise Playwright's installed Chromium. You can override it with `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. It starts and stops its own local Vite server on port 4173 with the Maps key blank, and blocks third-party photos/fonts to exercise local fallbacks. Screenshots are saved under ignored `test-results/`. No paid browser-testing service is used.

## Branding and assets

The palette uses charcoal/black, deep purple, warm orange, and restrained gradients. Branding pairs the unchanged `src/assets/dusk-logo-new.png` transparent sun-and-crescent symbol with a light-weight white DUSK wordmark in both phone and desktop headers, and in the larger desktop footer placement. The older black-background logo is no longer displayed. Images retain their intrinsic aspect ratios and original colors. The combined symbol and text use transparent, borderless containers across screen sizes. No cropping, filters, transparency tricks, redrawing, or recoloring are applied.

`public/favicon.svg` centers the new transparent symbol PNG, embedded byte-for-byte, on a transparent square without adding a background. Regenerate it with `node scripts/generate-favicon.mjs` after replacing the symbol source; no image service or additional dependency is required. The temporary SVG and temporary branding labels have been removed.

Venue and hero photography comes from Unsplash. Low Tide's unavailable image was replaced with a working bar image. All cards and the hero fall back to the bundled `public/images/venue-fallback.svg` on image failure. Google Fonts is optional: system font fallbacks remain available when offline.

## Map behavior

Maps loads when Map is first opened with a configured key. Its instance is reused for market, search, category, and saved-spot changes. Selecting a demo pin opens the same non-redeemable preview as the list. Fictional venues show **Demo location — directions unavailable**. Future real venues must be published with a verified address and valid, independently verified coordinates to receive pins and directions. See [Introducing verified venues](docs/data-model.md#introducing-verified-venues).

On phones, categories use one horizontally scrollable row. The Map screen keeps search above a taller map, with a short demo warning and less introductory spacing; results and Saved only remain below it. Desktop layout is preserved. The complete filtered card list stays visible below the map. Missing keys, script/network failures, a 15-second load timeout, and Google authorization failures show an explanatory fallback. Location is requested only after pressing **Use my location**; the browser controls permission. It is optional, held in component memory for the session, not saved to local storage or sent to a DUSK backend, and provided to Google Maps to center the map. Denied/unavailable location leaves manual browsing intact. Codespaces HTTPS (or localhost) is required for browser geolocation.

## Data model foundation

Phase 6B.3 adds an independent local database and security foundation. See [Local backend setup, security boundaries, and tests](docs/local-backend.md). The application continues using its bundled demo catalog.

Phase 6B.4 adds an explicit local backend mode and synthetic customer email-code authentication. See [Local application integration and acceptance checklist](docs/backend-integration.md). Default demo browsing remains independent of Supabase.

See [Phase 6B.4 founder acceptance evidence and closure checklist](docs/phase-6b4-acceptance.md) and the [proposed Phase 6C venue-management plan](docs/phase-6c-plan.md). Phase 6C implementation and production publication remain unauthorized.

The [consolidated refinement audit and native verification record](docs/phase-6b4-refinements.md) supersedes the initial top-padding correction and provides one combined acceptance checklist.

[Data model design](docs/data-model.md) documents venue, customer, and staff contracts and future relationships. Offers reference shared venue IDs; numeric saved-deal IDs remain compatible. Customer/staff types are not instantiated or persisted. Promoter profiles, nightlife events, guest lists, and table reservations remain fixed off with no MVP UI, backend, or services.

Saved spots stay in browser local storage with a session-only fallback if storage fails. Backend customer accounts are available only in the explicit local test mode. Real inventory, production verification, age verification, and redemption require later implementation.

## Verification limits

Automated tests cover map marker/filter synchronization, marker previews and directions eligibility, SDK load/authorization failures and timeout, optional location success/denial, image fallback, keyboard focus, existing discovery/saving, and fixture integrity. The real Google Maps service and billing/key restrictions have not been exercised: no key or paid service was provisioned. Chromium layout/navigation checks pass at 320, 375, 390, and 430 CSS pixels, with simulated 34px bottom and 47px top iPhone insets and a desktop check at 1280px. They check horizontal overflow, 44px tap targets, bottom clearance, shared filters, persisted saved deals, and browser history. New stub-SDK browser checks confirm the mobile map starts within the first 330px and is at least 400px tall in an 812px viewport, with no page overflow and the map clear of bottom navigation. These tests do not verify Google tiles or live touch gestures. Real iPhone Safari safe-area/keyboard behavior and key-backed Google Maps rendering still require device verification before release.

No deployment, merge, paid-service activation, or real alcoholic promotion is part of this change.
