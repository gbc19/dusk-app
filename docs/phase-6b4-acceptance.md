# Phase 6B.4 acceptance review — November 29, 2026

Reviewed baseline: `521aad8065b152ec6bdb059ebede2c30c53c8e61`, branch `feat/dusk-nightlife-app`, PR #1 open and unmerged. This is acceptance for a local synthetic integration, not authorization to launch or publish alcohol promotions.

## Founder-reported manual results

The founder reported successful browser and Pixel 8 emulator testing in this chat on November 29. The report is the evidence source; these results were not independently repeated by Codex during this closure review.

| Area | Reported result |
| --- | --- |
| Local backend | Startup and connectivity passed |
| Registration | Synthetic customer signup and email verification through Mailpit passed |
| Login/logout | Customer sign-in and sign-out passed |
| Recovery | Password recovery/reset passed; old password rejected and new password accepted |
| Android backend | Emulator connected to the local Supabase API |
| Sessions | Navigation and reload behavior tested successfully; durable native persistence remains intentionally unsupported |
| Outage | Backend outage handling and subsequent recovery passed |
| Android Maps | Native Google Maps functionality passed |
| Discovery | Las Vegas, Atlantic City, NYC switching, venue selection, categories, saving/unsaving passed |
| Normal demo restoration | Original Android demo rebuilt/restored and regression-tested, including fictional $1 previews |
| Shutdown | Backend stopped with data retained |
| Git hygiene | No outstanding tracked changes; untracked `android/.idea/` intentionally retained |

Codex's read-only inspection of the founder checkout confirmed baseline HEAD, the retained untracked Android Studio directory, and the existing Android configuration stash. This review does not reset that database, restore the stash, or remove IDE files.

## Follow-up corrections

**Consolidated round:** the founder subsequently verified commit `29d9bc4` on November 29: install, at-rest portrait status clearance, expanded account panel, corrected discovery label, disabled publication/empty public feed, keyboard scrolling, portrait resume, native Maps/three markets, and restoration/regression of the normal demo. The founder also identified scrolling, landscape, gesture-bar, keyboard and contrast defects. The top-padding approach described below is historical and is replaced by [the consolidated viewport/refinement work](phase-6b4-refinements.md), which contains the item-by-item audit and single remaining acceptance pass.

The result count previously displayed `Demo offers` unconditionally. It now displays `Venue discovery` for a supplied public/backend catalog and retains `Demo offers` for the bundled fictional catalog. This wording grants no publication or redemption authority.

The backend test panel preceded the header but had no safe-area padding. The panel now uses the larger of browser safe-area and native top-inset values, plus ordinary spacing. A small read-only Android plugin obtains status-bar/cutout geometry in CSS pixels. The hook refreshes after initial layout, resize, focus, and visibility changes, and cleans up listeners. It does not change system-bar configuration, consume native insets, move map views, add a dependency, or alter Maps credentials. The normal demo bundle has no backend panel.

Chromium checks simulate nonzero browser/native insets and ensure they are not added together. Native hook tests mock the bridge. APK compilation checks Java integration. These checks do not prove the final visual result on a device. No emulator was connected during this review's ADB availability check.

## Closure decision

The checklist in this section describes the earlier `29d9bc4` follow-up. Use the consolidated refinement document for current evidence and closure recommendation. Do not close this phase until the required Android corrections have actually been verified.

The founder's manual evidence resolves the previous Windows backend and emulator-connectivity blockers for the accepted baseline. Core Phase 6B.4 behavior is accepted within the local synthetic scope. Formal sign-off on the follow-up UI correction still needs one targeted Pixel 8 retest after installing the updated APK:

1. Build/sync the explicit local Android test mode following [the integration guide](backend-integration.md), then rebuild/install the debug APK. A web-only sync cannot register a new Java plugin in an already-installed APK.
2. Verify the mode heading, account summary, expanded inputs, and recovery controls stay below the status bar in portrait and landscape, including after background/resume and keyboard use.
3. Confirm `Venue discovery` replaces `Demo offers` in backend mode and that public feeds remain empty with publication disabled.
4. Recheck native Maps and market switching. Restore the normal demo build, confirm `Demo offers`, fictional previews, and Saved behavior, then remove ADB reverse and stop the backend with data retained.

Close Phase 6B.4 when these narrow checks pass and CI is green. No new backend functional blocker has been identified in this review. Phase 6C is planning only until the founder authorizes implementation.

## Outstanding limitations and release gates

| Limitation | Consequence / required follow-up |
| --- | --- |
| Browser Maps configuration | Android success does not verify the browser key, HTTP-referrer/API restrictions, quotas, or live browser tiles. Use the existing Maps guide; no key changes or extra paid APIs are needed for this review. The no-key/error list fallback remains supported. |
| Native sign-in persistence | Tokens remain in memory. Reload/process death requires login. Approve a maintained Keystore-backed storage approach and test refresh, logout, device backup/restore, and lifecycle before durable native sign-in. Preferences/localStorage are not secure substitutes. |
| Web sessions | Tab-scoped sessionStorage remains script-accessible. Production needs a reviewed session threat model, CSP/headers, dependency maintenance, and tested XSS defenses. |
| Production security | Hosted environment isolation, TLS, secrets/rotation, administrator bootstrap/recovery, MFA operations, rate limits/abuse controls, monitoring/redaction, backups/restore drills, and security review are not completed by a local pilot. |
| Deletion/privacy | Approve and implement deletion/anonymization, retention, privacy notices, store-required deletion entry points, and incident handling before collecting real customer data. |
| Publication/legal | Keep both release flags disabled. Verified real venue identity/licensing, jurisdiction-specific legal review, age/ID process, and explicit founder release authorization are separate gates. No claim, redemption, payment, or real promotion is enabled. |
| Physical devices/iOS | Real Android devices, system bars, keyboard, OS lifecycle, accessibility and iOS/Xcode/signing/backend/Maps flows remain unverified. Pixel emulator and Chromium evidence do not replace these checks. |
| Network isolation | Founder verified the firewall guard/setup. External-machine isolation has not been independently tested; never relax protection to make emulator connectivity work. |
| Experimental local runtime | CLI/service versions remain pinned. Review upgrades together and test retained-data compatibility. Disposable CI resets are separate from the founder's retained database. |

These production and platform gates do not prevent closing the agreed local-only milestone after the targeted UI retest. They do prevent treating this milestone as production release approval.
