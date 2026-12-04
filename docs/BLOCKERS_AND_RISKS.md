# DutyPe — Remaining Blockers & Risk Register

**Updated:** 2026-11-28  
**Branch:** `backup/complete-code-2026-09-29`

| Risk ID | Severity | Area | Status | Exact Blocker / Remediation Required |
| --- | --- | --- | --- | --- |
| **R-01** | **CRITICAL** | `functions/src/razorpay.ts` & `functions/.env.dutype-860ac` | **Open — Blocked on Secret Rotation** | Live `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` are committed in git. Rotate both in Razorpay Dashboard, store via `firebase functions:secrets:set RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`, bind `secrets: [...]` on functions, then delete committed secret strings. |
| **R-02** | **CRITICAL** | `firestore.rules` (`users`, `employer_profiles`) & `storage.rules` | **Repaired Locally — Deploy Pending** | Hardened locally in `firestore.rules` and `storage.rules`; not yet deployed to `dutype-860ac`. Deploy via `firebase deploy --only firestore:rules,storage`. |
| **R-03** | **HIGH** | `SpinAndWinScreen.kt` | **Open — Needs Server Design** | Reward state uses local `SharedPreferences` (`totalDummyCoins`); client Firestore writes (`app_analytics`, `users/{uid}/game_stats`, `spin_game_events`) fail with `PERMISSION_DENIED` under default-deny rules. Move spins & rewards to an App-Check-protected Cloud Function. |
| **R-04** | **HIGH** | `web/app/api/digilocker/callback/route.ts` | **Open — External Portal Pending** | `DIGILOCKER_STATUS=PENDING`. Callback marks sessions `AUTHORIZED` without server OAuth token exchange with API Setu. |
| **R-05** | **MEDIUM** | `jobs.dutype.in` DNS | **Blocked on GoDaddy DNS Update** | Static portal is live at `https://dutype-jobs.web.app`. Owner must add `jobs.dutype.in` in Firebase Hosting (`dutype-jobs`), delete temporary GoDaddy `CNAME` (`jobs -> dutype.in`), and add Firebase `TXT` + `A` records (`Host: jobs`). |
| **R-06** | **MEDIUM** | Integration & Contract Test Suites | **Open** | `functions/test/integration/*.int.test.ts` require Firebase Auth/Firestore emulators (`npm run test:integration`). `web/package.json` references missing `tests/product.test.cjs` and `tests/browser.test.cjs`. `functions/package.json` uses `npx tsx` without listing `tsx` in `devDependencies`. |
| **R-07** | **MEDIUM** | `web/` & `firebase.json` CSP + `/hungr` | **Open** | No `Content-Security-Policy` header on `dutype.in`. Unrelated `Hungr` food waitlist remains inside `dutype.in` and Android app (`HungrSurveyBottomSheet.kt`). |
