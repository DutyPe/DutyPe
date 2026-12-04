# DutyPe — Work Package Tracker

**Updated:** 2026-11-28  
**Branch:** `backup/complete-code-2026-09-29`  
**Note:** Earlier V3 files (`MASTER_DIRECTIVE.md`, `WORK_PACKAGE_TRACKER.md`, `SESSION_HANDOFF.md`, `BLOCKERS_AND_RISKS.md`) did not exist in the repository; this tracker records verified work packages completed in code and those blocked pending deployment/secret rotation.

| WP ID | Work Package | Status | Verification Evidence |
| --- | --- | --- | --- |
| **WP-1** | Static Job Alerts Portal (`jobs-portal/`, `jobs.dutype.in`) | **Completed (DNS cutover pending)** | `npm --prefix jobs-portal run build` (`23/23` pages), deployed to `https://dutype-jobs.web.app` (HTTP 200) |
| **WP-2** | `completeRegistration` Auth Bypass Fix (`functions/src/profiles.ts`) | **Completed & Compiled** | `npm --prefix functions run build` + `typecheck` + `test` (`56/56`) |
| **WP-3** | Employer Quota Alignment (`dutype-ai.ts`, `instant.ts`) | **Completed & Tested** | `npm --prefix functions run build` + `test` (`56/56`) |
| **WP-4** | Remove Orphaned Deleted-Service Functions Tests | **Completed & Tested** | `npm --prefix functions test` (`56/56`, 0 failed) |
| **WP-5** | Firestore & Storage Privilege Hardening (`firestore.rules`, `storage.rules`) | **Completed Locally (Deploy Pending)** | Locked `users/{uid}`, `employer_profiles/{uid}` billing/verified fields, `/banners/**`, `/dynamic_assets/**` |
| **WP-6** | Web Admin Fail-Closed Session & Route Hardening | **Completed & Built** | `admin-session.ts`, `session/route.ts`, `admin/layout.tsx` (`noindex`), `robots.ts`, `firebase.json` |
| **WP-7** | Web Homepage / SEO / City Expansion / Grant-Perk Fixes | **Completed & Built** | Removed Home Services from `web/app/page.tsx`, fixed `privacy`/`terms` titles, `/jobs` `<h1>`, `grant-perk` `recipientId`, `dashboard` `All India`, added Tier-1/2 cities (`Bengaluru`, etc.); `npm --prefix web run build` exit 0 |
| **WP-8** | Public Waitlist Input & Rate-Limit Hardening (`/api/hungr/survey`) | **Completed & Built** | Added IP rate limiting + strict 10-digit Indian phone validation + field caps |
| **WP-9** | Android `SchemaLogicTest`, Hindi Parity (3,024 strings), & Lint Cleanup | **Completed & Tested** | `.\gradlew.bat testDebugUnitTest --no-daemon` exit 0 (`22/22`); removed duplicate branches in `NotificationDetailScreen.kt` |
| **WP-10** | Razorpay Secret Rotation & Secret Manager Migration | **Blocked (Owner Action Required)** | See [BLOCKERS_AND_RISKS.md](./BLOCKERS_AND_RISKS.md) |
| **WP-11** | Spin & Win Server Authority & DigiLocker Token Exchange | **Blocked (Product/External Credentials)** | See [BLOCKERS_AND_RISKS.md](./BLOCKERS_AND_RISKS.md) |
| **WP-12** | Live Deployment (`dutype-860ac`) & Emulator Integration Run | **Blocked (Approval Required)** | Pending rules/functions/hosting deploy & emulator run |
