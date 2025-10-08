# Prompt for Cursor: Split Student & Staff Mobile Apps

You are working in the `mapmars` mono-repo. The goal is to ship two distinct React Native/Expo binaries: a **Student App** limited to the student role and a **Staff App** covering all non-student operational roles (warden, security guard, supervisors, etc.). Update the code and documentation so the build tooling, runtime role gating, and functional specs are consistent with this split.

## Implementation Requirements

1. **Create variant-specific roots**
   - Introduce `mobile/src/apps/StudentApp.tsx` and `mobile/src/apps/StaffApp.tsx` that encapsulate the shared bootstrapping logic (restore auth, hide splash, register push) but render different navigation trees.
   - Factor the duplicated setup from the existing `mobile/src/App.tsx` into a reusable helper (e.g., `createAppShell(allowedRoles, navigatorForRole)` in `mobile/src/apps/createAppShell.tsx`) so both apps can share lifecycle code while enforcing distinct role allowlists.
   - Student app: only allow the `Student` role. If a different role logs in, immediately show an `UnsupportedRoleScreen` that explains the user must install the staff build and provides a logout button.
   - Staff app: allow the operational roles exposed by the navigators (`Warden`, `Guard`, `HKSupervisor`, `RMSupervisor`, `LaundryManager`, `SportsManager`, `CampusManager`, `Rector`, `SuperAdmin`). Render a friendly error screen if a student authenticates in the staff binary.
   - Replace the top-level `mobile/App.tsx` with a thin wrapper that delegates to the correct variant based on `Constants.expoConfig?.extra.appVariant`. Add `mobile/AppStudent.tsx` and `mobile/AppStaff.tsx` entry points that import the respective root components; these will be referenced by Expo during bundling.

2. **Navigation composition**
   - Add a new `mobile/src/navigation/StaffNavigator.tsx` that maps each allowed staff role to its navigator component (reuse existing navigators such as `WardenNavigator`, `SupervisorNavigator`, `LaundryNavigator`, `SportsNavigator`, `GuardNavigator`, `CampusManagerNavigator`, `RectorNavigator`, `SuperAdminNavigator`). The staff app shell should pick the correct navigator from this mapping at runtime.
   - Remove any now-dead role-switching logic from `mobile/src/App.tsx` and ensure student navigation only contains student screens.

3. **Auth store enhancements**
   - Update `mobile/src/store/auth.ts` so the underlying store can receive an `allowedRoles` array and `deviceName` string (e.g., `student-app`, `staff-app`). The login, OTP, and bootstrap flows should reject tokens whose role is not in the allowlist by clearing state and surfacing a friendly error that the role is not permitted in this app.
   - Expose two hooks: `useStudentAuthStore` and `useStaffAuthStore` that wrap the shared factory. Update all consumers in the new student/staff app roots to import the correct hook.
   - Ensure `device_name` sent to the backend reflects the binary (`student-app` or `staff-app`) so audit logs stay accurate.

4. **Expo configuration & build scripts**
   - Replace `mobile/app.json` with `mobile/app.config.ts` that generates variant-specific Expo configs based on `process.env.APP_VARIANT` (`student` default, `staff` alternate). Assign unique app names, slugs, bundle identifiers (`com.mapmars.hmstudent`, `com.mapmars.hmsstaff`), Android package names, icons, and Expo extra fields (`appVariant`, `apiBase` sourced from `app.config.sample.json`).
   - Add `mobile/index.student.js` and `mobile/index.staff.js` that call `registerRootComponent` with `AppStudent`/`AppStaff`. Update `package.json` scripts with `start:student`, `start:staff`, `android:student`, `android:staff`, `ios:student`, `ios:staff`, and `build:*` commands that set `APP_VARIANT` and `EXPO_APP_ENTRY` appropriately before invoking Expo.
   - Update `mobile/app.config.sample.json` to remove JavaScript comments, provide real JSON with both API endpoints, and document how to copy it to `app.config.json`.

5. **UI polish & tests**
   - Create `mobile/src/screens/Auth/UnsupportedRoleScreen.tsx` reused by both apps, with copy tailored via props (`expectedVariant`). Include a button that triggers the relevant auth store’s `logout` action.
   - Add Jest tests under `mobile/__tests__/apps/StudentApp.test.tsx` and `mobile/__tests__/apps/StaffApp.test.tsx` that mock the auth store and assert that unsupported roles render the guard screen and call `logout`. Update any existing tests broken by the store refactor.
   - Run `npm run lint`, `npm run typecheck`, and `npm run test` from the `mobile` directory and ensure they pass.

## Documentation Updates

Update the documentation artifacts so they align with the two-binary strategy:

- **`prd_v_1_1.md`** – Document that the Student App and Staff App are separate deliverables, call out which roles belong to each, and describe the enforced role checks.
- **`erd_v_1_1.md`** – Annotate role entities with an `app_surface` (student_app vs staff_app) and explain how the staff binary supports multiple operational roles.
- **`user_stories_v_1_1.md`** – Split mobile stories into Student App vs Staff App subsections. Add/adjust acceptance criteria to mention the dedicated binaries and role restrictions.
- **`docs/uat/mobile/UAT_Mobile_AllRoles_v1.3.md`** – Reorganize the matrix so student scenarios map to the Student App, while staff role scenarios reference the Staff App build identifier. Include a regression note verifying that the wrong role in either app shows the unsupported screen.
- Wherever prior docs referenced "one mobile app" update the language to "Student App" or "Staff App" as appropriate.

## Acceptance Checklist

- Both Expo variants boot independently and show the correct navigation after login.
- Logging in with an unsupported role in either binary results in the Unsupported Role screen and a forced logout.
- Build/start scripts for both variants work locally.
- Updated docs clearly describe the split and the new operational expectations.
- Lint, type-check, and Jest test suites pass.

Produce a cohesive PR that includes code, tests, and documentation updates meeting the above requirements.
