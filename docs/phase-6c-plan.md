# Proposed Phase 6C — Venue Management

Planning only. No Phase 6C code, database migration, hosted service, real venue, or publication switch is authorized by this document. Keep PR #1 unmerged. Use synthetic data, local Supabase and disposable CI; preserve browser/native Maps and the separate demo experience.

## Recommended minimum scope

Build a small browser-first management workspace within the existing React application/service layer. Do not add a separate framework or paid admin product. Keep customer browsing anonymous and Saved data local. Management data must never be substituted into the public discovery feed or bundled demo catalog.

Start with manually provisioned synthetic staff assignments. Customers cannot request or assign a role. Existing DUSK-admin operations retain authority over membership and venue verification. Defer email invitations, staff self-service onboarding, file uploads, hosted provisioning, and broad administrator dashboards.

| Actor | Initial management scope |
| --- | --- |
| Anonymous/customer | No management access; normal discovery and own customer account only |
| Assigned employee | Read only the assigned venue workspace after MFA; no role changes, edits, review, or publication |
| Assigned manager | Read own venue workspace; create offer identities and immutable revisions, submit for review, pause offers, inspect permitted history; MFA required |
| DUSK administrator | Manage synthetic assignments; edit material venue facts, verify/invalidate, review exact submitted revisions and suspend; MFA required |
| Database owner | Trusted local bootstrap only; credentials never enter browser/native code |

Material venue facts remain administrator-controlled initially. Letting managers edit licensing/address/coordinates requires a separately designed review workflow and founder approval. Managers cannot approve or publish their own offers or promote employees. Do not add manager invitation privileges implicitly.

## Reuse and gaps found in the current implementation

Reuse stable market/venue/account IDs, domain catalog/offer validators, schedule JSONB validation, private verification evidence, immutable revisions, audit events, and the controlled RPCs already in migrations. Existing operations include `create_offer`, `create_offer_revision`, `submit_offer_revision`, `pause_offer`, `set_membership`, `update_venue_details`, verification operations, and administrator revision decisions.

The current frontend database type is intentionally customer-only. It does not yet type the management RPCs or `my_venues`. Existing base-table RLS does not make private tables safe to expose directly. Add narrow typed API projections for management context, assigned venues, own-venue offers/revisions, and safe review/audit summaries. Verification evidence stays behind the existing MFA-admin operation.

Existing staff venue read policies can allow an authorized active assignment at AAL1. Before exposing the workspace, require AAL2 for management projections at the database boundary, not merely in React. Review the relevant RLS and helper grants so the new projections cannot reveal cross-venue records. Keep only the minimal own-account/context needed to show the MFA prompt before step-up. No client metadata or cached role string grants authority.

Existing revisions are immutable and offer operations lock rows and support request IDs. Use those capabilities rather than overwriting revisions. Reuse the existing local-date/IANA-zone/overnight/DST/exception model. The client preview explains timing but never authorizes alcohol service or capacity.

## Ordered milestones and acceptance criteria

| Order | Deliverable | Acceptance |
| --- | --- | --- |
| 6C.1 | Access context and MFA | Enroll/challenge/verify TOTP with synthetic users; server-enforced AAL2 before workspace reads/writes; ordinary customer and wrong-venue access denied; no role assignment through signup/profile metadata |
| 6C.2 | Read-only workspace | Assigned-venue selector; venue facts, offer state and safe history; query/RPC projections explicitly scoped and validated; empty/error/retry states; revocation and account deactivation stop old-session access |
| 6C.3 | Offer draft revisions | Manager creates a draft, edits via new immutable revision, previews schedule and exceptions, submits exact revision; retries use stable request IDs; double-click/concurrent saves do not overwrite or mix venues |
| 6C.4 | Review and pause | Admin approves/rejects/revokes exact revisions with reasons; manager can pause but never approve/publish; rejection requires new revision; transitions and audit writes are atomic |
| 6C.5 | Regression/acceptance | Full database/Auth/API/unit/browser/build/security suites; manual manager/employee/admin tests in two synthetic venues; normal Android Maps/demo/Saved regression; document cleanup and retained data |

Approval is a review state, not activation. The first Phase 6C workspace should show `Publication disabled` and provide no activation button. Existing backend publication RPCs must still reject even an MFA administrator while release controls are off. A schedule preview and approved synthetic revision must not enter the consumer feed. Real activation, publication and redemption require separate authorization and legal readiness.

## Security implementation requirements

- Add versioned migrations only for demonstrated API/security gaps. Review SQL first and test on a separate disposable database. Never reset the founder's retained database. Use explicit grants, deny-by-default RLS, safe search paths, and caller checks in security-definer operations.
- Validate venue ownership/assignment and current active account on every request. Test stale JWTs after membership removal/deactivation; check privileges again after locking for writes. UI hiding is only usability.
- Keep private verification, licensing evidence, customer emails, and unrelated staff/account records out of employee/manager responses. Expose only needed audit fields, with stable identities and no secret material.
- Implement TOTP enrollment/verification with safe QR/secret handling; no secrets/tokens/verification codes in logs, URLs, analytics, screenshots, or committed fixtures. Approve administrator MFA recovery before real staff use.
- Keep service-role keys/database passwords out of all public configuration. Reuse the public client, API allowlist, asset scanner and release guard. No broad table-write grants or direct privilege mutation from the frontend.
- Do not persist sensitive staff drafts in localStorage by default. Clear private workspace state on logout, revocation, venue change, expiry and failed authorization. Use explicit refresh on foreground and server checks on every write.
- Separate consumer-public, staff-operational and admin-verification DTOs. Do not reuse `public_venues` as an internal workspace or leak internal records into public data. Preserve venue identity for future modules without implementing dating, reservations, events or loyalty tables.

## Required automated security cases

Test customer, employee, manager, admin at AAL1/AAL2; two unrelated venues and multi-venue assignments; direct forged HTTP calls as well as UI routes; expired/revoked sessions; removed assignments; inactive accounts; retry/concurrency; invalid schedule/zone/DST/overnight/exceptions; exact-revision review; immutable history; atomic audit events; immediate public withdrawal after suspension/revocation/verification invalidation; no public synthetic records; publication flags still false; no secrets/development endpoint in release native assets.

Use existing pgTAP and ordinary local Auth/API tests. Only fixture bootstrap/cleanup can use local privileged credentials. Browser tests stub Maps and need no paid services. Successful client routing alone does not prove RLS. Add negative tests before extending management exposure.

## Dependencies, effort and approval decisions

Dependencies are the targeted Phase 6B.4 Android inset retest, founder approval of the role matrix/scope, synthetic staff provisioning, narrow MFA-protected management API design, and an approved migration/testing sequence. Native persistent login and iOS are not prerequisites for a browser-first synthetic workspace. They remain prerequisites for their eventual release requirements.

Estimate approximately 12–20 focused engineering days including security tests and review, plus founder acceptance time. This is a planning range, not a delivery commitment. Local operating cost remains zero additional service subscriptions; CI stays within the repository's existing allowance. No hosted Supabase plan is required. Re-estimate after reviewing the API/MFA gap design.

Founder decisions before implementation:

1. Approve browser-first local synthetic workspace, with Android management UI deferred.
2. Approve the role matrix, admin-only membership/material-venue changes, and TOTP step-up for staff workspace access.
3. Approve manual synthetic assignment/bootstrap and defer invitations/uploads.
4. Approve draft/revision/submission/review/pause scope with activation/publication disabled.
5. Approve 6C.1 first, then review each milestone before expanding scope.

No decision here authorizes production accounts, real promotions, paid services, merge, or deployment.
