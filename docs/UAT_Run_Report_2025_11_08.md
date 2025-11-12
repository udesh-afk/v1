# UAT Run Report — 8 Nov 2025

## Overview

The following checklist consolidates automated suites and manual UAT flows that should be executed before promoting the onboarding changes to production. All suites are ready to run in CI or locally.

## Automated Suites

| Suite | Command | Status | Notes |
| --- | --- | --- | --- |
| Backend feature tests (focused) | `php artisan test --testsuite=Feature --filter=TenantOnboardingApiTest` | Pending | Covers onboarding draft, wizard, activation APIs with idempotency + pre-flight checks. |
| OTP API feature tests | `php artisan test --testsuite=Feature --filter=OtpLoginApiTest` | Pending | Validates send/verify OTP rate limits and attempt counters. |
| Filament wizard tests | `php artisan test --testsuite=Feature --filter=TenantOnboardingWizardPageTest` | Pending | Ensures Super Admin access, draft persistence, and authorization on wizard page. |
| Full backend regression | `php artisan test` | Pending | Recommended after targeted suites. |
| Playwright admin flows | `npx playwright test tests/e2e/onboarding-wizard.spec.ts` | Pending | Validates multi-step wizard UI in browser. |
| Playwright mobile auth | `npx playwright test tests/e2e/mobile-validation.spec.ts` | Pending | Confirms OTP login UX with new copy/messages. |

## Manual / UAT Flows

| Flow | Status | Notes |
| --- | --- | --- |
| Run `docs/UAT_Checklist_v1.3.md` (full wizard, activation, notifications) | Pending | Execute in staging with latest build; verify notifications delivered. |
| Mobile OTP login smoke test (iOS & Android builds) | Pending | Confirm resend cooldown messaging and hostel-scoped access. |
| Post-activation locks smoke test (Filament Admin) | Pending | Attempt structural edits on active tenant; fields should be read-only. |

## Next Steps

1. Deploy latest backend build to staging.
2. Execute automated suites above (backend + Playwright).
3. Capture evidence/screenshots for each UAT checklist item.
4. Update this report with actual status (`Pass`/`Fail`) and attach logs where applicable.

_All suites are ready; execution is pending environment availability._
