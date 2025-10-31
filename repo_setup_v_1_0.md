# RepoSetup_v1.0.md — MAP‑HMS Monorepo

**Release:** v1.0  
**Date:** 26‑Sep‑2025 (IST)  
**Owner:** MAP Co‑Pilot  
**Goal:** A fast, reliable developer experience for **2 devs** using **Cursor Pro**, with batteries‑included local env (DB/Redis/S3/AV), opinionated scripts, and CI/CD.

---

## 1) Monorepo Layout
```
map-hms/
  .editorconfig
  .gitattributes
  .gitignore
  CODEOWNERS
  README.md
  Makefile
  docker-compose.yml            # local only (MySQL, Redis, MinIO, ClamAV, Mailpit)
  devcontainer.json             # optional (VS Code/Cursor remote container)
  /infra/                       # IaC (terraform or notes)
  /scripts/                     # helper bash/node scripts
  /config/                      # lint, format, commit rules
    pint.json
    phpstan.neon
    psalm.xml
    .eslintrc.json
    .prettierrc
    commitlint.config.js
  /.github/workflows/           # CI/CD pipelines
    api-ci.yml
    mobile-ci.yml
    deploy-staging.yml
    deploy-prod.yml

  /api/                         # Laravel 11 + Filament v3 + Livewire 3
    .env.example
    composer.json
    pint.json (symlink to ../config/pint.json)
    phpstan.neon (symlink)
    /app
      /Domain                  # (optional) by‑module folders
      /Models
      /Policies
      /Http
        /Controllers
        /Middleware
        /Resources
      /Services
        /Auth
        /Payments
        /Uploads
        /Notifications
      /Observers
      /Console
    /bootstrap
    /config
    /database
      /factories
      /migrations
      /seeders
    /routes (api.php, console.php)
    /resources (Filament panels, views)
    /tests (Pest/PHPUnit)

  /mobile/                      # React Native (TypeScript)
    .env.example
    app.json / android/ / ios/
    package.json
    /src
      /theme
      /components
      /screens
        /Auth
        /Student
        /Guard
        /Warden
        /Rector
        /Supervisor
        /Laundry
        /Sports
      /navigation
      /api (OpenAPI generated client or fetch wrappers)
      /store (Zustand)
      /utils
      /hooks
      /assets
      index.tsx
```

---

## 2) Toolchain Versions

### Backend / API
- **PHP** 8.2+ (8.3.x recommended)
- **Laravel** 12.x (composer.json defines ^12.0, currently 12.33.0)
- **Composer** 2.x
- **Database**: MySQL 8.0.x / PostgreSQL 14+
- **Redis** 7.x (for queues & caching)

### Mobile / React Native
- **Node.js** 18 LTS (set via `.nvmrc` or Volta)
- **React Native** 0.72.x (package.json defines ^0.72.10)
- **Java** 17 (Android builds)
- **CocoaPods** latest (iOS)

### Build Tools
- **Filament** v3.3+ (UI admin panel)
- **Stancl Tenancy** v3.9+ (multi-tenant architecture)

Optional: install **asdf** to pin versions uniformly.

---

## 3) Local Environment (Docker Compose)
`docker-compose.yml` (excerpt):
```yaml
version: "3.9"
services:
  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: map_hms
      MYSQL_ROOT_PASSWORD: root
      MYSQL_USER: map
      MYSQL_PASSWORD: map
    ports: ["3306:3306"]
  redis:
    image: redis:7
    ports: ["6379:6379"]
  minio:
    image: minio/minio
    command: server /data --console-address :9001
    environment:
      MINIO_ROOT_USER: minio
      MINIO_ROOT_PASSWORD: minio123
    ports: ["9000:9000","9001:9001"]
  clamav:
    image: clamav/clamav:latest
    ports: ["3310:3310"]
  mailpit:
    image: axllent/mailpit
    ports: ["8025:8025"]
```

MinIO buckets to create: `map-hms-dev` with folders `/tickets/`, `/checklists/`, `/receipts/`, `/notices/`, `/medical/`, `/exports/`.

**Make targets** will auto‑create these.

---

## 4) Makefile (DX)
```makefile
.PHONY: setup up down seed migrate fmt lint test api mobile

setup: ## First-time setup
	cp api/.env.example api/.env || true
	cp mobile/.env.example mobile/.env || true
	docker compose up -d
	cd api && composer install && php artisan key:generate && php artisan migrate --seed
	cd mobile && npm i

up: ## Start local services
	docker compose up -d

Down:
	docker compose down -v

migrate:
	cd api && php artisan migrate

seed:
	cd api && php artisan db:seed

fmt:
	cd api && ./vendor/bin/pint
	cd mobile && npm run format

lint:
	cd api && ./vendor/bin/phpstan analyse --memory-limit=1G || true
	cd mobile && npm run lint

 test:
	cd api && php artisan test
	cd mobile && npm test

api:
	cd api && php artisan serve --host=0.0.0.0 --port=8000

mobile:
	cd mobile && npm run start
```

---

## 5) Environment Files
### 5.1 API `.env.example`
```
APP_ENV=local
APP_KEY=
APP_URL=http://localhost:8000
APP_TIMEZONE=Asia/Kolkata

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=map_hms
DB_USERNAME=map
DB_PASSWORD=map

REDIS_HOST=127.0.0.1
REDIS_PORT=6379

FILES_S3_DRIVER=minio
FILES_S3_BUCKET=map-hms-dev
FILES_S3_REGION=ap-south-1
FILES_S3_ENDPOINT=http://127.0.0.1:9000
FILES_S3_KEY=minio
FILES_S3_SECRET=minio123
S3_PRESIGN_EXPIRES=900

AVSCAN_HOST=127.0.0.1
AVSCAN_PORT=3310

MSG91_API_KEY=dev
MSG91_SENDER=MAPHST
SENDGRID_API_KEY=dev
FCM_SERVER_KEY=dev

RAZORPAY_KEY_ID=dev
RAZORPAY_KEY_SECRET=dev
RAZORPAY_WEBHOOK_SECRET=dev

SENTRY_DSN=
```

### 5.2 Mobile `.env.example`
```
API_BASE=http://localhost:8000/v1
SENTRY_DSN=
FCM_VAPID_KEY=
```
Use `react-native-config` to read; ensure secrets not committed.

---

## 6) Laravel Conventions
- **Namespaces:** `App\Domain\<Module>` (OutPass, Gate, Attendance, Tickets, Laundry, Sports, Notices, Payments, Imports, Onboarding).  
- **Policies:** Gate everything by `tenant_id`, `campus_id`, `hostel_id` scope; Spatie `laravel-permission` for roles; `UserScope` enforced in policies.  
- **Global TenantScope:** Eloquent global scope + middleware ensures header `X-Tenant-ID` (optional if inferred by user role).  
- **Migrations:** Every business table includes `tenant_id`, `created_at`, `updated_at`. Use helpers:
```php
Schema::create('x', function (Blueprint $t) {
  $t->id();
  $t->foreignId('tenant_id')->index();
  // ... business columns
  $t->timestamps();
});
```
- **Seeders:** `SuperAdmin`, `CampusManager`, `Rector`, `Warden`, `HKSupervisor`, `RMSupervisor`, `Guard`, `LaundryManager`, `SportsManager`, `CollegeMgmt`, `Student` roles + one sample tenant/campus/hostel.  
- **Queues:** Use Redis + Horizon; queues: `default`, `notifications`, `webhooks`, `exports`, `uploads`.

---

## 7) Filament Panels
- **Panels:** `AdminPanel` (Super Admin), `CampusPanel` (Campus Manager), `RectorPanel` (read‑mostly).  
- **Theme:** `primary=#1E56D9`, rounded‑xl, light tables.  
- **Resources:** Students, Rooms, Beds, Allocations, OutPasses, Attendance Sessions, Tickets, Laundry, Sports, Notices, Payment Requests, Exports, Imports, Incidents, Settings.

---

## 8) React Native Conventions
- **Language:** TypeScript.  
- **Navigation:** `@react-navigation/native` (stack + tabs).  
- **State:** **Zustand** (simple, no boilerplate).  
- **HTTP:** `fetch` with small wrapper (retry/backoff, auth headers).  
- **Forms:** `react-hook-form` + `zod` for validation.  
- **Push:** `@react-native-firebase/messaging`.  
- **Images:** `react-native-image-picker`; limit 3 photos, compress before upload.  
- **Env:** `react-native-config` for `API_BASE`, keys.  
- **Theming:** `src/theme` from **DesignSystem_v1.0.md**.

**Folder pattern:**
```
src/
  screens/<Role>/<Screen>.tsx
  components/
  api/client.ts
  store/auth.ts
  store/offlineQueue.ts
  utils/time.ts
```

**Offline queue**: simple SQLite or file queue for Guard/Warden events; flush on network regain.

---

## 9) Code Quality & Hooks
- **PHP:** Pint (PSR‑12) + PHPStan/Psalm (level tuned) + Pest tests.  
- **JS/TS:** ESLint (airbnb‑lite) + Prettier + Jest/RTL + Detox E2E.  
- **Git hooks (Husky):**  
  - `pre-commit`: pint, eslint, unit tests (fast suite).  
  - `commit-msg`: commitlint (Conventional Commits).  
- **Commit style:** `feat(api): add outpass approve endpoint`.

---

## 10) Git Strategy & Branching
- Default branch: `main`. Dev branch: `develop`.  
- **Feature branches:** `feat/<module>-<short>`  
- **Release tags:** `v1.0.0`, `v1.0.1`…  
- **Hotfix:** `hotfix/<issue>` → PR to `main` then back‑merge to `develop`.

---

## 11) CI/CD (GitHub Actions)
### 11.1 API CI (`.github/workflows/api-ci.yml`)
- Triggers: PRs, pushes to `develop`, tags.  
- Jobs:  
  1) **Build PHP** (8.3) → composer install, cache.  
  2) **Lint/Test** → Pint, PHPStan, Pest, generate coverage.  
  3) **Artifacts** → `.env.example`, migration status, OpenAPI generation (optional).

### 11.2 Mobile CI (`mobile-ci.yml`)
- Node 18; cache npm; lint; unit tests; build Android debug APK for artifact; optional iOS build on mac runner.

### 11.3 Deploy (`deploy-staging.yml`, `deploy-prod.yml`)
- Manual `workflow_dispatch` or on tag.  
- Steps: build API, sync to EC2/Elastic Beanstalk/CodeDeploy; run migrations; restart Horizon; cache clear.  
- Mobile deploy separate via Play Console / App Store Connect (manual or Fastlane later).

---

## 12) Feature Flags & Config
- Stored at **tenant.settings** and **hostel** fields (overnight).  
- Laravel config access via dedicated `ConfigService`.  
- Flags cached (Redis) with 60s TTL and bust on update.

---

## 13) Secrets & Access
- **No secrets in repo.** `.env` only for local; CI pulls from **GitHub Encrypted Secrets** which mirror **SSM** keys.  
- Access review quarterly; rotation runbook in SecurityPlan.

---

## 14) Data & Migrations
- Use `php artisan make:migration add_tenant_and_timestamps_to_<table>` for legacy; all new tables bake in `tenant_id`.  
- Idempotency tables: `WEBHOOK_LOG`, unique `(event_id)`.  
- Heavy tables (`GATE_EVENT`, `PRODUCT_EVENT`) — consider monthly table suffixes or MySQL partitions post‑pilot.

---

## 15) Sample Bootstrap (First Run)
```bash
# 1) Clone & bootstrap
make setup

# 2) API server
make api

# 3) Mobile app (Metro)
make mobile
# then run Android emulator or plug device
```

Seed creates **Super Admin**, **Campus Manager**, **Rector**, **Warden** test users with phone numbers `+9198xxxxxx01..05` and OTP `123456` (local only).

---

## 16) Codeowners & Reviews
```
# CODEOWNERS
* @map-dev1 @map-dev2
/api/* @map-dev1
/mobile/* @map-dev2
```
- PR template asks for: scope, screenshots, tests, security impact, feature flags toggled.

---

## 17) Backups & Data Safety (Local)
- MySQL: `scripts/db-dump.sh` and `db-restore.sh`.  
- MinIO: lifecycle not enforced locally; manual cleanup via console (http://localhost:9001).

---

## 18) Next Steps
- After repo init, run **CursorSetup_v1.0.md** and apply **CursorRules_v1.0.cursorrules**.  
- Generate API client for mobile from `API_Spec_v1.1.yaml` (openapi‑typescript or simple fetch wrappers).
