# Consolidated Phase 6B.4 refinement round

Local synthetic scope only. PR #1 stays unmerged. No database migration, backend reset, new dependency, paid service, Maps credential change, publication, redemption, or Phase 6C implementation is included.

## Audit and disposition

The audit compared the backlog with the accepted implementation before selecting bounded changes. Existing work was retained rather than rebuilt.

| Android issue | Finding and correction |
| --- | --- |
| A1 Scrolling under status bar/cutout | Resting-element padding cannot clip scrolling. Android now uses `viewport-fit=contain` with Capacitor 8's built-in SystemBars native handling. The WebView and underlying map share the contained native content area. Removed the duplicate custom top-inset plugin/hook. |
| A2 Landscape navigation overlaps heading | A width-only desktop rule positioned navigation absolutely at page top. The app now owns its positioning context so desktop navigation anchors to its header below backend controls. Short viewports up to 1024px use compact mobile navigation with an explicit bottom placement override. Normal desktop demo layout is preserved. |
| A3 Bottom gesture bar overlap | Native containment handles all four system-bar/cutout edges, not only top padding. Browser/iOS retain existing cover/safe-area behavior. |
| A4 Keyboard space/reachability | Explicit `adjustResize` cooperates with Capacitor's IME handling. In short focused-account viewports, navigation returns to document flow instead of covering form controls. The document remains scrollable, including its final action. No keyboard plugin or nested scrolling container was added. |
| A5 Icon contrast | Built-in SystemBars DARK style selects light icons. Native window/background colors match DUSK charcoal. No hidden status bar or global transport change. |
| A6 Excessive gap | Removed duplicate native inset padding, hid the technical build marker while retaining the release guard, and tightened backend panel spacing. Header starts immediately after the panel; the native viewport already owns system clearance. |

| Backlog item | Initial classification | Disposition |
| --- | --- | --- |
| C1 Usable mobile map space | Mostly completed | Preserve the previously tested larger portrait map and search/filter ordering; bound short-landscape map height using dynamic viewport height. Navigation/search/filter accessibility stays intact. |
| C2 Branded markers | Correction | Use the existing unmodified sun/crescent PNG in browser and native markers. Browser price text remains readable; native uses the SDK's cached, scaled icon. No new artwork/service/asset duplication. |
| C3 Details/offer hierarchy | Correction | Add canonical venue neighborhood/city, clarify description and offer heading typography, use scrollable dynamic-height dialogs and a full-width mobile save action. All fictional warnings and directions restrictions remain. |
| C4 Discover spacing | Bounded refinement | Trim mobile introduction/heading/tool gaps; retain branding, copy and the existing card design. |
| C5 Horizontal categories | Already completed | Preserve one scroll row, visible thin scrollbar and partially visible next chip on narrow phones. No extra row or duplicate hint. |
| C6 Native touch/layering | Existing SDK behavior plus verification | Preserve SDK hit-testing via `elementFromPoint`, resize/scroll handling and native-map-under-WebView layering. Test actual native taps/gestures and overlays after viewport correction. No replacement map/gesture architecture. |
| C7 Rotation/cities/filter/navigation/resume | Existing functionality, regression required | Keep shared market centers and existing SDK lifecycle; run browser/unit regressions and actual emulator checks. |
| C8 One pin per venue/stable updates | Correction | Shared pin projection keys by venue ID and groups filtered offers. Browser marker objects/native IDs survive unchanged filters. Remove/add only missing or materially changed native markers. Conflicting coordinates for one identity fail closed. |
| C9 Consistent records/directions | Already completed, strengthened | Cards/pins/details still reference the same venue record and existing guards. Never generate demo directions. Shared pin projection does not promote verification. |
| C10 Recoverable Maps failures | Correction | Failed browser script loads no longer poison the promise cache. Add explicit browser/native error retry; native ready-state reload handles blank tiles the SDK may not report. No automatic retry loop or additional Google service. |
| C11 Android Back | Correction | A small Activity callback delegates to existing app history: dismiss a detail first, then prior app destination; a deep-linked destination returns to Discover, and Back at the root uses Android's normal exit behavior. No router/App plugin dependency. |
| C12 Network loss/recovery | Existing safe fallback plus bounded map recovery | Preserve backend unavailable/empty distinction, public-only reads and local demo independence. Keep matching venue list available when Maps fails; expose deliberate map reload. No tunnel, firewall relaxation or TLS override. |

## Separate work requiring approval

- Keep a native map alive across all screens only after a lifecycle/layering design review. This round preserves current safe mount/unmount ownership; it removes needless marker churn within an open map.
- When a venue has multiple matching offers, its single marker opens the first currently filtered preview. A venue-level multi-offer chooser/grouped cards requires product/design approval. No such data expansion is introduced here.
- The native SDK does not reliably report missing tiles or authentication failures after creation. Automated tile-health classification, telemetry and any added network dependency need a separate design. A reload button is provided without claiming automatic outage detection.
- Persistent native authentication, production privacy/deletion/security/legal work, physical Android devices and iOS remain separate release gates. No dating, events, reservations, transportation, AI, themes or new backend capability is implemented.

## Native verification method

Use the authorized Pixel 8 emulator with a temporary local ADB WebView debug forward for DOM geometry and ordinary ADB taps, scrolling, rotation and screenshots. The layout test APK uses a synthetic build-only public key, no backend reverse mapping, and no real account. The retained local database stays stopped and unchanged. This tests layout/outage behavior, not a repeat of founder-authenticated registration/recovery.

Observed native layout evidence: portrait contained viewport 411×840 CSS pixels; landscape 864×359; landscape with real IME 864×122. Landscape navigation bottom equals viewport bottom. The final verification button was fully reachable at y≈63…107 within the 122px IME viewport. Screenshots showed light status icons on charcoal, cutout side containment, and a separate bottom gesture strip. Portrait keyboard rotation and background/resume restored correct geometry. Android Back dismissed the IME without exiting.

Actual normal-demo verification also passed: live Google tiles and branded native markers; Las Vegas seven pins, Atlantic City four and NYC two; Beer filter reduced Atlantic City to Low Tide; real marker taps opened the matching Low Tide/Desert Signal records; demo details had no directions link; Saved toggled and returned to its exact prior stored value; Back dismissed the detail while staying on Map, then returned from Saved to the prior Map destination. Native pan and double-tap changed camera bounds. Landscape map geometry was y≈90…270 with navigation at y≈303, so the whole 180px map remained usable. Background/resume preserved native map state. Native camera margins were corrected for device density after initial branded icons clipped at an edge.

Emulator Wi-Fi and data were briefly disabled: `navigator.onLine` became false, all seven fictional cards stayed available, and native map reload remained usable. Both network settings were restored to their original enabled values; online became true, deliberate reload returned seven pins and visible live tiles. This is a real emulator network/outage check, not an Auth/backend recovery test. Pinch was not independently automated; include it in the single founder gesture check. Tile painting can lag SDK readiness; no tile-health guarantee is inferred from the ready status.

Automated local results include 95 unit/component tests, Chromium portrait/short-landscape/desktop checks, TypeScript/web build, both Android debug APK builds, and the default-native credential/development-endpoint scan. Chromium uses SDK stubs and simulated browser/short-viewport checks; it does not produce the native findings above. The unchanged database/Auth/network suites are run again by the PR's CI on disposable data. Consult the final commit checks for final counts and CI outcome.

Automated tests distinguish mocked native SDK/geometry from live emulator results. CI rebuilds only a disposable database. No instruction in this document authorizes resetting the founder database.

## One consolidated founder acceptance pass

Use the existing [local Android build instructions](backend-integration.md). Pull the updated development branch, run `npm ci`, sync/build/install the **local debug** APK with JDK 21; a web sync alone cannot update native configuration/Back handling. Keep existing ignored client configuration and restricted Maps key. Never pop the Android configuration stash or remove IDE files for this test.

1. **Backend portrait:** collapse/expand account panel; scroll first and last controls; confirm no status-bar/camera overlap, light icons, compact spacing and `Venue discovery`. Public feed remains empty and publication disabled.
2. **Backend landscape + keyboard:** rotate both ways, focus email/password/code, scroll to every action. Hide keyboard with Back. Check heading/nav separation and bottom gesture clearance. Background/resume and return to portrait.
3. **Existing synthetic Auth:** one sign-in/sign-out and recovery smoke test using local Mailpit if desired; previous full founder verification remains recorded. Check outage/retry without demo substitution. Do not use real customer data.
4. **Restore normal demo:** sync/build/install normal APK. Check fictional $1 previews and `Demo offers`, Discover spacing, categories, branded markers, and unchanged tagline.
5. **Maps loop:** Las Vegas → Atlantic City → NYC; category/search/Saved filters; tap markers and cards; verify matching details and no demo directions. Pan/pinch, rotate, background/resume, navigate away/back, and use Back to dismiss details before changing destination.
6. **Failure/recovery:** with the matching list still usable, test emulator network loss/reconnection and deliberate `Reload map`. Do not change API keys or firewall rules to simulate failure.
7. **Cleanup:** remove any backend reverse mapping, restore normal demo and portrait/rotation preference, stop backend with data retained. Confirm tracked files are clean; intentionally retained `android/.idea/` and existing stash remain.

Do not mark Phase 6B.4 closed on compilation or mocks alone. Record the actual native outcomes, final CI result, and any unresolved behavior before closure. Phase 6C remains a proposed plan until separately authorized.

## Closure recommendation

The six required Android corrections have now been exercised successfully on the Pixel 8 emulator, including actual scrolling, IME, rotation and resume. Recommend founder sign-off after the one consolidated acceptance pass above and green CI. Do not automatically declare the milestone closed or begin Phase 6C. Remaining release gates and separate-work items are explicit above; physical-device/iOS verification and persistent native auth are not silently treated as completed.
