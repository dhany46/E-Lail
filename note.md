# Project Notes (Resume Context)

## Release
- Current version: `1.5.3`
- Latest commit: `dd73903`
- Branch: `main`
- Push status: pushed to `origin/main`

## Key Changes Applied

### 1) Ramadan Widget (Student Dashboard)
File: `src/components/student/dashboard/PrayerCountdown.jsx`
- Removed geolocation permission request.
- Locked prayer-time calculation to Purwakarta coordinates.

### 2) ESLint Ignore Cleanup
File: `eslint.config.js`
- Added ignore patterns for generated Android build/assets folders.

### 3) Student History - Guru Messages UI
File: `src/pages/student/history/HistoryMobile.jsx`
- Rebuilt message cards with collapsible sections.
- Default state: collapsed.
- Added "Ada Pesan Baru Nih" indicator near message date.
- Indicator disappears after opening corresponding card.
- Read state persisted in localStorage:
  - `history_seen_class_msg`
  - `history_seen_personal_msg`
- Only latest message per category is shown (old replaced by new).

### 4) Student Profile - Remove Unused Message Section
File: `src/pages/student/profile/ProfileMobile.jsx`
- Removed teacher message feature/UI.
- Removed related imports/state/effects.
- Removed leftover literal text artifacts (`` `r`n`r`n ``) that leaked into UI.
- Cleaned unused variables so file lint is clean.

### 5) Student Dashboard Points Bug (Stuck at 1000)
File: `src/pages/student/dashboard/index.jsx`
- Root cause: activities fetched with `limit: 100`, so points were truncated.
- Fix: implemented full pagination loading for all activities before computing stats.
- Result: dashboard total points now aligns with actual data/leaderboard.

### 6) Admin Dashboard Total Points Accuracy
File: `src/pages/admin/dashboard/DashboardMobile.jsx`
- Reworked total points calculation to avoid 1000-row cap behavior.
- Priority: use RPC `get_all_student_points` for aggregation.
- Fallback: keyset pagination by `created_at` and sum all validated points.
- Added validated total points display in hero for quick verification.

### 7) Changelog + Version Bump
Files:
- `package.json`
- `package-lock.json`
- `src/data/changelog.js`

- Bumped app version to `1.5.3`.
- Added changelog entry for this release.

## Validation Performed
- Targeted lint checks passed for edited files:
  - `src/pages/student/dashboard/index.jsx`
  - `src/pages/student/profile/ProfileMobile.jsx`
  - `src/pages/admin/dashboard/DashboardMobile.jsx`
  - `src/pages/student/history/HistoryMobile.jsx`
- Global lint still has unrelated legacy issues in other files.

## Next Suggested Check (Manual)
- Verify in UI:
  1. Student dashboard total points equals leaderboard points for same student.
  2. History message cards:
     - default collapsed
     - "Ada Pesan Baru Nih" appears only for unread latest message
     - indicator disappears after open
  3. Admin dashboard validated total points matches DB aggregate.
