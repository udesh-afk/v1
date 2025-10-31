# Document Index_v1.1.md

**Release:** MAP‑HMS v1.0  
**Date:** 13‑Oct‑2025 (IST)  
**Owner:** MAP Co‑Pilot  
**Tenancy Model:** Database-per-tenant (Stancl Tenancy v3.9)  
**Stack:** Laravel 12 + Filament v3 + Livewire 3, PostgreSQL 14, React Native 0.72, Redis 7, S3, FCM, MSG91, SendGrid, AWS (EC2+ALB, RDS, ElastiCache), Sentry, CloudWatch

> **What's new in v1.1 (Oct 2025 update):** Full database-per-tenant implementation, Laravel 12 migration, deep-linking support (maphms://), AsyncStorage size guards, documentation cleanup with archived historical reports, and code review fixes applied.

---

## Versioning & Change Control
- **SemVer per file** (e.g., `PRD_v1.1.md`). Minor bumps record doc‑only refinements; major bumps reflect scope decisions.  
- **Changelog footer** in each file summarises deltas since previous version.  
- Source of truth remains this **Document Index**.

---

## Package Contents (v1.1)

### Product & Requirements
1. **PRD_v1.1.md** — comprehensive product requirements (modules, policies, acceptance, risks).  
2. **UserStories_v1.1.md** — role/module stories with measurable ACs + negative cases.  
3. **DesignSystem_v1.0.md** — visual & UX guidelines (colors/typography, spacing, motion, components for RN + Filament).

### Data & Architecture
4. **ERD_v1.1.mmd** — Mermaid ERD (entities/keys/relations; multi‑tenant notes).  
5. **DataDictionary_v1.1.md** — fields, types, indexes, constraints, retention, audit columns.  
6. **DeploymentDiagram_v1.0.mmd** — deployment view (AWS/Infra).  
7. **GateFlows_v1.0.mmd** — student/guard/rector sequences.  
8. **Wireframes_v1.0.md** — low‑fi key UIs.

### APIs & Integration
9. **API_Spec_v1.1.yaml** — consolidated OpenAPI (endpoints, models, auth scopes, webhooks, errors, rate limits).  
10. **IntegrationRunbooks_v1.0.md** — Razorpay, MSG91, SendGrid, FCM/APNs setup & test steps.

### Security, Testing, Delivery
11. **SecurityPlan_MASVS_v1.0.md** — MASVS mapping + backend controls + exceptions.  
12. **ImplementationPlan_v1.0.md** — phases, sprints, CI/CD, feature flags, migrations/runbooks.  
13. **TestStrategy_v1.0.md** — unit/API/UI, perf, security, UAT protocol, exit gates.  
14. **OpsAnalytics_v1.0.md** — events/metrics, dashboards, exports, governance.  
15. **ReleasePackage_v1.0.md** — store readiness, runbooks, rollback, comms, sign‑offs.

### Engineering Standards & Cursor Setup
16. **RepoSetup_v1.0.md** — mono‑repo structure, scripts, environments, Makefile.  
17. **CursorSetup_v1.0.md** — installing models, workspace tips, prompts, conventions.  
18. **CursorRules_v1.0.cursorrules** — strict guardrails for AI edits (coding standards, secrets, tests, docs).  
19. **CodingStandards_v1.0.md** — PHP/Laravel Pint + PHPStan, JS/TS ESLint/Prettier, commit style, PR checklist.  
20. **ConfigSamples_v1.0.zip (text listing)** — `.editorconfig`, `pint.json`, `phpstan.neon`, `.eslintrc.json`, `.prettierrc`, `tsconfig.json`, `package.json` scripts, `composer.json` scripts, `.gitattributes`, `.gitignore`, `commitlint.config.js`, Husky hooks, `docker-compose.yml` (optional), `devcontainer.json` (optional).

### Status & Reporting
21. **PROJECT_STATUS.md** — Current implementation status, testing results, known issues, deployment readiness (updated Oct 13, 2025).
22. **CODE_REVIEW_FIXES_COMPLETE.md** — October 2025 code review findings and resolutions.
23. **.archive/** — Historical implementation reports, git push logs, and deprecated quick-start guides (not tracked in git).

---

## Delivery Status
- ✅ Already in canvas: SecurityPlan_MASVS_v1.0.md, ImplementationPlan_v1.0.md, TestStrategy_v1.0.md, OpsAnalytics_v1.0.md, ReleasePackage_v1.0.md, DeploymentDiagram_v1.0.mmd, GateFlows_v1.0.mmd, Wireframes_v1.0.md.  
- 🚧 To be added now in order: **PRD_v1.1.md**, **ERD_v1.1.mmd**, **DataDictionary_v1.1.md**, **UserStories_v1.1.md**, **API_Spec_v1.1.yaml**, **DesignSystem_v1.0.md**, **IntegrationRunbooks_v1.0.md**, **RepoSetup_v1.0.md**, **CursorSetup_v1.0.md**, **CursorRules_v1.0.cursorrules**, **CodingStandards_v1.0.md**, **ConfigSamples_v1.0.zip (text listing)**.

---

## Zip Bundle
Use **ZIP_HowTo_and_Scripts_v1.0.md** (already in canvas) for one‑command scripts to download & bundle.

---

## Index Maintenance
- When any file changes, update its entry here and bump its version.  
- Keep **IDs/role names** consistent across all docs and code.

