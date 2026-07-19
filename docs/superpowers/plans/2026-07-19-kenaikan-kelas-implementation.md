# Kenaikan Kelas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun wizard admin mobile untuk memetakan siswa ke kelas tujuan, meluluskan siswa tingkat akhir, dan mengganti wali kelas secara atomik pada awal tahun ajaran.

**Architecture:** Logika pemetaan dan validasi dibuat sebagai modul JavaScript murni yang diuji dengan `node:test`; pembacaan data dan eksekusi RPC dibungkus oleh satu service Supabase; seluruh perubahan siswa, wali, dan konfigurasi tahun ajaran dilakukan oleh satu transaksi PostgreSQL. UI berupa route mobile baru dengan wizard empat langkah, sedangkan halaman siswa memperoleh filter Aktif/Alumni.

**Tech Stack:** React 19, React Router, Supabase JS 2, PostgreSQL/PLpgSQL, Tailwind CSS, Node.js built-in test runner, Vite 5.

## Global Constraints

- Tidak menyimpan riwayat kelas atau wali kelas.
- Siswa lulus tetap disimpan dengan `status = 'graduated'`, `class_id = null`, dan `graduated_at` terisi.
- Kelas tujuan harus dibuat sebelum wizard dijalankan.
- Penugasan `Guru Kelas` dan guru mata pelajaran tidak diubah oleh wizard.
- Seluruh mutasi kenaikan kelas harus atomik melalui satu RPC; frontend tidak boleh memperbarui siswa satu per satu.
- Proses untuk `lastPromotionYear` yang sama harus ditolak.
- Query siswa aktif pada login, leaderboard, dashboard, laporan guru, dan pesan harus mengecualikan alumni.
- Login tetap email/NIS tanpa Supabase Auth; akses wizard dibatasi oleh route Admin, tetapi RPC tidak memiliki verifikasi role yang tepercaya di database.

---

## File Map

- Create `supabase/migrations/202607190001_add_student_status.sql`: menambah status alumni, index, dan constraint siswa aktif.
- Create `supabase/migrations/202607190002_promote_students_rpc.sql`: transaksi promosi, validasi admin, wali, dan eksekusi ganda.
- Create `src/features/classPromotion/promotionRules.js`: ekspansi mapping, validasi, preview, serta validasi tahun ajaran.
- Create `src/features/classPromotion/promotionRules.test.js`: unit test logika murni.
- Create `src/services/academicPromotionService.js`: mengambil setup dan memanggil RPC.
- Create `src/pages/admin/class-promotion/index.jsx`: entry route responsif; mobile aktif dan desktop diberi gate informatif.
- Create `src/pages/admin/class-promotion/ClassPromotionMobile.jsx`: state machine wizard dan orchestration.
- Create `src/pages/admin/class-promotion/steps/AcademicYearStep.jsx`: tahun ajaran dan semester.
- Create `src/pages/admin/class-promotion/steps/ClassMappingStep.jsx`: mapping kelas dan pengecualian siswa.
- Create `src/pages/admin/class-promotion/steps/HomeroomStep.jsx`: penggantian wali kelas.
- Create `src/pages/admin/class-promotion/steps/PromotionPreviewStep.jsx`: ringkasan dan konfirmasi.
- Modify `src/App.jsx`: route `/admin/class-promotion`.
- Modify `src/layouts/DashboardLayout.jsx`: header kembali dan sembunyikan bottom nav pada wizard.
- Modify `src/pages/admin/classes/ClassesMobile.jsx`: tombol masuk wizard dan peringatan wali kosong.
- Modify `src/services/studentDataService.js`: status-aware student reads/writes.
- Modify `src/services/storage/repositories/configRepository.js`: konfigurasi tahun ajaran aktif.
- Modify `src/pages/admin/students/StudentsMobile.jsx`: filter Aktif/Alumni dan aktivasi kembali.
- Modify query aktif pada `src/services/auth/supabaseAuthAdapter.js`, `src/services/leaderboardService.js`, `src/services/dashboardService.js`, `src/services/messageService.js`, `src/services/activityService.jsx`, `src/pages/teacher/reports/ReportsMobile.jsx`, dan `src/pages/admin/dashboard/DashboardMobile.jsx`.
- Modify `src/pages/student/dashboard/index.jsx` dan `src/pages/student/profile/ProfileMobile.jsx`: memakai konfigurasi tahun ajaran aktif untuk label/rentang semester.
- Modify `package.json`: script `test` berbasis Node.

---

### Task 1: Pure Promotion Rules and Unit-Test Foundation

**Files:**
- Create: `src/features/classPromotion/promotionRules.test.js`
- Create: `src/features/classPromotion/promotionRules.js`
- Modify: `package.json`

**Interfaces:**
- Produces: `validateAcademicYear(value): boolean`
- Produces: `buildStudentAssignments({ classes, students, mappings, exceptions }): StudentAssignment[]`
- Produces: `validatePromotion({ assignments, homeroomAssignments, activeStudentIds }): { valid, errors }`
- Produces: `summarizePromotion(assignments): { moved, stayed, graduated, unresolved }`

- [ ] **Step 1: Add the test command and failing rule tests**

Add to `package.json` scripts:

```json
"test": "node --test src/**/*.test.js"
```

Create tests covering exact behavior:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateAcademicYear,
  buildStudentAssignments,
  validatePromotion,
  summarizePromotion
} from './promotionRules.js';

test('validates consecutive academic year', () => {
  assert.equal(validateAcademicYear('2026/2027'), true);
  assert.equal(validateAcademicYear('2026/2028'), false);
  assert.equal(validateAcademicYear('26/27'), false);
});

test('student exception overrides its class mapping', () => {
  const assignments = buildStudentAssignments({
    classes: [{ id: 'c5a', level: '5' }, { id: 'c6a', level: '6' }, { id: 'c6b', level: '6' }],
    students: [{ id: 's1', classId: 'c5a' }, { id: 's2', classId: 'c5a' }],
    mappings: { c5a: { type: 'class', classId: 'c6a' } },
    exceptions: { s2: { type: 'class', classId: 'c6b' } }
  });
  assert.deepEqual(assignments, [
    { studentId: 's1', sourceClassId: 'c5a', destinationType: 'class', classId: 'c6a' },
    { studentId: 's2', sourceClassId: 'c5a', destinationType: 'class', classId: 'c6b' }
  ]);
});

test('summarizes moved, stayed, graduated, and unresolved', () => {
  assert.deepEqual(summarizePromotion([
    { sourceClassId: 'a', destinationType: 'class', classId: 'b' },
    { sourceClassId: 'a', destinationType: 'stay', classId: 'a' },
    { sourceClassId: 'f', destinationType: 'graduate', classId: null },
    { sourceClassId: 'x', destinationType: 'unresolved', classId: null }
  ]), { moved: 1, stayed: 1, graduated: 1, unresolved: 1 });
});

test('rejects duplicate/missing students and duplicate homeroom teachers', () => {
  const result = validatePromotion({
    activeStudentIds: ['s1', 's2'],
    assignments: [
      { studentId: 's1', destinationType: 'class', classId: 'c2' },
      { studentId: 's1', destinationType: 'graduate', classId: null }
    ],
    homeroomAssignments: [
      { classId: 'c1', teacherId: 't1' },
      { classId: 'c2', teacherId: 't1' }
    ]
  });
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.sort(), [
    'DUPLICATE_HOMEROOM_TEACHER',
    'DUPLICATE_STUDENT_ASSIGNMENT',
    'MISSING_STUDENT_ASSIGNMENT'
  ]);
});
```

- [ ] **Step 2: Run tests and confirm the missing-module failure**

Run: `npm test`

Expected: FAIL because `promotionRules.js` does not exist or does not export the required functions.

- [ ] **Step 3: Implement the minimal pure rules module**

Implement destination normalization, exception precedence, exact active-student coverage, duplicate teacher detection, and summary counts. Represent an unset target as `{ type: 'unresolved', classId: null }`; normalize `stay` to the source class ID; normalize `graduate` to a null class ID.

Core year validation must be:

```js
export const validateAcademicYear = (value) => {
  const match = /^(\d{4})\/(\d{4})$/.exec(value || '');
  return Boolean(match && Number(match[2]) === Number(match[1]) + 1);
};
```

- [ ] **Step 4: Run unit tests**

Run: `npm test`

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json src/features/classPromotion/promotionRules.js src/features/classPromotion/promotionRules.test.js
git commit -m "test: add class promotion rules"
```

---

### Task 2: Student Status Database Migration

**Files:**
- Create: `supabase/migrations/202607190001_add_student_status.sql`

**Interfaces:**
- Produces: `students.status` with values `active|graduated`
- Produces: `students.graduated_at timestamptz`
- Produces: partial index `students_active_class_idx`

- [ ] **Step 1: Write migration SQL with pre/post assertions**

Create an idempotent migration:

```sql
alter table public.students
  add column if not exists status text not null default 'active',
  add column if not exists graduated_at timestamptz;

alter table public.students drop constraint if exists students_status_check;
alter table public.students add constraint students_status_check
  check (status in ('active', 'graduated'));

alter table public.students drop constraint if exists students_status_class_check;
alter table public.students add constraint students_status_class_check check (
  (status = 'active' and class_id is not null and graduated_at is null)
  or
  (status = 'graduated' and class_id is null and graduated_at is not null)
);

create index if not exists students_active_class_idx
  on public.students (class_id)
  where status = 'active';
```

Before enabling the second constraint, include a guarded `DO` block that raises a descriptive exception if legacy rows have null `class_id`; do not silently mark legacy data as graduated.

- [ ] **Step 2: Validate SQL locally**

Run: `rg -n "status|graduated_at|students_active_class_idx|students_status_class_check" supabase/migrations/202607190001_add_student_status.sql`

Expected: definitions for both columns, both constraints, and the partial index.

- [ ] **Step 3: Apply in a Supabase development project**

Apply the file contents through the Supabase Dashboard SQL editor for the development project, then verify:

```sql
select status, count(*) from public.students group by status;
```

Expected: existing students are `active`; no invalid null class IDs.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/202607190001_add_student_status.sql
git commit -m "feat: add graduated student status"
```

---

### Task 3: Atomic Promotion RPC

**Files:**
- Create: `supabase/migrations/202607190002_promote_students_rpc.sql`

**Interfaces:**
- Consumes: `students.status`, `students.graduated_at`
- Produces: `public.promote_students(p_academic_year text, p_semester text, p_student_assignments jsonb, p_homeroom_assignments jsonb) returns jsonb`

- [ ] **Step 1: Write the RPC migration**

The `security definer` function must set `search_path = public`. Karena aplikasi tidak memakai Supabase Auth, fungsi tidak memeriksa `auth.uid()` dan harus diberikan kepada role `anon` serta `authenticated`. Tambahkan komentar SQL yang menyatakan bahwa ini adalah batasan keamanan yang disengaja dan route Admin frontend bukan pengganti otorisasi database. Validate:

```sql
p_academic_year ~ '^\d{4}/\d{4}$'
and split_part(p_academic_year, '/', 2)::int
    = split_part(p_academic_year, '/', 1)::int + 1
and p_semester in ('Ganjil', 'Genap')
```

Expand `p_student_assignments` with `jsonb_to_recordset`, require every currently active student exactly once, require class destinations to exist, and reject duplicate non-null `teacherId` values. Lock the `app_settings` academic-year row plus all active students with `FOR UPDATE` before validation.

Perform these mutations inside the function transaction:

```sql
update public.students s
set class_id = case when a.destination_type = 'graduate' then null else a.class_id end,
    status = case when a.destination_type = 'graduate' then 'graduated' else 'active' end,
    graduated_at = case when a.destination_type = 'graduate' then now() else null end
from promotion_assignments a
where s.id = a.student_id;

update public.teachers set class_id = null where role = 'Wali Kelas';
-- Then assign each requested non-null teacher to its requested class.
```

Upsert `app_settings.key = 'academic_year_config'` with `academicYear`, `semester`, `lastPromotionAt`, `lastPromotionYear`, and summary. Return that same summary as JSON. Revoke execution from `public`, then grant execution explicitly to `anon` and `authenticated`.

- [ ] **Step 2: Test the RPC in a development database**

Use a transaction with two classes, three active students, and two wali records. Assert after the call that two students moved, one graduated, wali assignments changed, and the config row exists. Roll back the fixture transaction after assertions.

Expected: summary is `{ "moved": 2, "stayed": 0, "graduated": 1 }` and all rows match.

- [ ] **Step 3: Test rollback and duplicate-year guards**

Call with a nonexistent class ID and confirm no students or teachers changed. Call a valid fixture twice with the same year and confirm the second call raises `PROMOTION_ALREADY_EXECUTED`.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/202607190002_promote_students_rpc.sql
git commit -m "feat: add atomic class promotion rpc"
```

---

### Task 4: Promotion Data Service

**Files:**
- Create: `src/services/academicPromotionService.js`
- Create: `src/services/academicPromotionService.test.js`

**Interfaces:**
- Consumes: `buildStudentAssignments`, `validatePromotion`, `summarizePromotion`
- Produces: `getPromotionSetup(): Promise<{ classes, students, homeroomTeachers, config }>`
- Produces: `buildPromotionPreview(input): { assignments, summary, validation }`
- Produces: `executePromotion(payload): Promise<{ success, data?, error? }>`

- [ ] **Step 1: Write failing service tests with an injected Supabase client**

Test that `buildPromotionPreview` delegates to the pure rules, and that `executePromotion(payload, client)` calls:

```js
client.rpc('promote_students', {
  p_academic_year: payload.academicYear,
  p_semester: payload.semester,
  p_student_assignments: payload.studentAssignments,
  p_homeroom_assignments: payload.homeroomAssignments
});
```

Assert an RPC error becomes `{ success: false, error: error.message }` and success becomes `{ success: true, data }`.

- [ ] **Step 2: Run the focused tests**

Run: `node --test src/services/academicPromotionService.test.js`

Expected: FAIL because the service does not exist.

- [ ] **Step 3: Implement setup reads and RPC wrapper**

`getPromotionSetup` must read in parallel:

- `classes`: `id,name,level`;
- active `students`: `id,nis,name,class_id,status`;
- wali candidates: `id,name,niy,class_id,role` filtered to `role = 'Wali Kelas'`;
- `app_settings.value` for key `academic_year_config` using `maybeSingle()`.

Map database snake_case fields into `classId` consistently before returning.

- [ ] **Step 4: Run tests and lint the new files**

Run: `node --test src/services/academicPromotionService.test.js && npx eslint src/services/academicPromotionService.js src/features/classPromotion`

Expected: all tests PASS and ESLint exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/services/academicPromotionService.js src/services/academicPromotionService.test.js
git commit -m "feat: add class promotion service"
```

---

### Task 5: Mobile Wizard Shell, Year Step, and Class Mapping

**Files:**
- Create: `src/pages/admin/class-promotion/index.jsx`
- Create: `src/pages/admin/class-promotion/ClassPromotionMobile.jsx`
- Create: `src/pages/admin/class-promotion/steps/AcademicYearStep.jsx`
- Create: `src/pages/admin/class-promotion/steps/ClassMappingStep.jsx`
- Modify: `src/App.jsx`
- Modify: `src/layouts/DashboardLayout.jsx`
- Modify: `src/pages/admin/classes/ClassesMobile.jsx`

**Interfaces:**
- Consumes: `getPromotionSetup()`, `buildPromotionPreview(input)`
- Produces: wizard state `{ academicYear, semester, mappings, exceptions, homeroomAssignments }`

- [ ] **Step 1: Add the lazy route and special mobile layout behavior**

In `App.jsx`, lazy-load the page and add:

```jsx
<Route path="class-promotion" element={<ClassPromotion />} />
```

In `DashboardLayout`, treat `/admin/class-promotion` like a subpage: show `AdminHeaderMobile` with subtitle `Atur kenaikan kelas dan wali kelas`, back to `/admin/classes`, and do not render `AdminBottomNavMobile` on this route.

- [ ] **Step 2: Add the entry button on ClassesMobile**

Add a labeled `GraduationCap` action in the class header that navigates to `/admin/class-promotion`. Keep the existing plus button for creating classes.

- [ ] **Step 3: Build the year step**

Render controlled inputs for `academicYear` and `semester`; show the current config; disable **Lanjut** until `validateAcademicYear` passes. Use Indonesian error copy: `Gunakan format 2026/2027 dan pastikan tahunnya berurutan.`

- [ ] **Step 4: Build class mapping and exception controls**

For every class with active students, render source name, count, destination dropdown, and expandable student list. Initialize level `6` mappings to `{ type: 'graduate', classId: null }`, all other levels to unresolved. A student override is removed when it matches the class-level mapping; otherwise save it under `exceptions[studentId]`.

- [ ] **Step 5: Verify build and mobile routing**

Run: `npm run build`

Expected: Vite build exits 0. At a viewport below 1024px, `/admin/classes` opens the wizard, back returns to Classes, and the bottom nav is hidden only in the wizard.

- [ ] **Step 6: Commit**

```bash
git add src/App.jsx src/layouts/DashboardLayout.jsx src/pages/admin/classes/ClassesMobile.jsx src/pages/admin/class-promotion
git commit -m "feat: add class promotion mapping wizard"
```

---

### Task 6: Homeroom, Preview, and Atomic Execution UI

**Files:**
- Create: `src/pages/admin/class-promotion/steps/HomeroomStep.jsx`
- Create: `src/pages/admin/class-promotion/steps/PromotionPreviewStep.jsx`
- Modify: `src/pages/admin/class-promotion/ClassPromotionMobile.jsx`

**Interfaces:**
- Consumes: `buildPromotionPreview`, `executePromotion`
- Produces: complete RPC payload and success summary

- [ ] **Step 1: Build homeroom assignment step**

Show only classes that will contain active students after assignments. Default each class to its current wali, allow null, and prevent a selected wali from appearing as available for a second class. Display a non-blocking amber warning for classes with no wali.

- [ ] **Step 2: Build preview step**

Render cards for `moved`, `stayed`, `graduated`, `unresolved`, and classes without wali. Render mapping details and exceptions. If validation has errors, translate codes into Indonesian and keep **Proses Kenaikan Kelas** disabled.

Tambahkan **Export Pratinjau** menggunakan `exportToExcel` yang sudah ada. Setiap baris memuat NIS, nama siswa, kelas asal, keputusan (`Pindah`, `Tetap`, atau `Lulus`), dan kelas tujuan. Nama file: `Pratinjau_Kenaikan_Kelas_<tahun>.xlsx`. Export hanya membaca `preview.assignments` dan tidak memanggil RPC.

- [ ] **Step 3: Add typed confirmation and execution state**

Require the exact academic-year string. On submit:

```js
const result = await executePromotion({
  academicYear,
  semester,
  studentAssignments: preview.assignments,
  homeroomAssignments
});
```

Disable navigation and submit while loading. On success show returned counts and a button back to Data Kelas. On `PROMOTION_ALREADY_EXECUTED`, display the latest config summary instead of encouraging a retry.

- [ ] **Step 4: Add unsaved-navigation protection**

Use `beforeunload` for browser close/refresh and a confirmation modal for the wizard back button whenever mappings differ from defaults. Remove the listener after successful execution.

- [ ] **Step 5: Verify error and success states**

Run: `npm run build && npm test`

Expected: build succeeds and all unit tests pass. Manually confirm unresolved mappings block execution, duplicate wali selection is impossible, a simulated RPC error preserves wizard state, and double-click cannot issue two RPC calls.

- [ ] **Step 6: Commit**

```bash
git add src/pages/admin/class-promotion
git commit -m "feat: execute class promotion from mobile wizard"
```

---

### Task 7: Active and Alumni Student Management

**Files:**
- Modify: `src/services/studentDataService.js`
- Modify: `src/pages/admin/students/StudentsMobile.jsx`
- Create: `src/features/classPromotion/studentStatus.test.js`

**Interfaces:**
- Produces: `getStudents({ status = 'active' } = {})`
- Produces: `reactivateStudent(studentId, classId)`
- Produces: mapped student properties `status`, `graduatedAt`

- [ ] **Step 1: Write a failing mapping/query-contract test**

Extract/export a pure `mapStudentRow(row)` helper and test:

```js
const row = {
  id: 's1', name: 'Ahmad', class_id: null,
  status: 'graduated', graduated_at: '2026-07-01T00:00:00Z', classes: null
};
const mapped = mapStudentRow(row);
assert.equal(mapped.class, 'Lulus');
assert.equal(mapped.classId, null);
assert.equal(mapped.status, 'graduated');
assert.equal(mapped.graduatedAt, '2026-07-01T00:00:00Z');
```

- [ ] **Step 2: Update student service**

Change `getStudents` to accept a status option and add `.eq('status', status)` unless status is `all`. Include `status,graduated_at` in selected rows. Implement reactivation as one update:

```js
export const reactivateStudent = async (studentId, classId) => updateStudent(studentId, {
  classId,
  status: 'active',
  graduatedAt: null
});
```

Extend `updateStudent` to map `status` and `graduatedAt` to snake_case.

- [ ] **Step 3: Add Aktif/Alumni filter to StudentsMobile**

Reload data on status change. For alumni, replace grouping by class with one `Lulus/Alumni` group, show formatted `graduatedAt`, hide class-point presentation that implies current enrollment, and expose **Aktifkan Kembali**. Reactivation must require a class selection before calling the service.

- [ ] **Step 4: Run tests and build**

Run: `npm test && npm run build`

Expected: tests PASS; build succeeds; active count excludes alumni and reactivated students reappear in their selected class.

- [ ] **Step 5: Commit**

```bash
git add src/services/studentDataService.js src/pages/admin/students/StudentsMobile.jsx src/features/classPromotion/studentStatus.test.js
git commit -m "feat: manage graduated students"
```

---

### Task 8: Exclude Alumni Across Active-Student Features

**Files:**
- Modify: `src/services/auth/supabaseAuthAdapter.js`
- Modify: `src/services/leaderboardService.js`
- Modify: `src/services/dashboardService.js`
- Modify: `src/services/messageService.js`
- Modify: `src/services/activityService.jsx`
- Modify: `src/pages/teacher/reports/ReportsMobile.jsx`
- Modify: `src/pages/admin/dashboard/DashboardMobile.jsx`
- Modify: `src/services/auth/localAuthAdapter.js`
- Modify: `src/services/storage/repositories/configRepository.js`
- Modify: `src/pages/student/dashboard/index.jsx`
- Modify: `src/pages/student/profile/ProfileMobile.jsx`

**Interfaces:**
- Consumes: `students.status`
- Produces: active-only login, reporting, leaderboard, dashboard counts, and message recipients

- [ ] **Step 1: Audit every student read**

Run:

```bash
rg -n "from\(['\"]students(_data)?['\"]\)" src
```

Classify each result as active-only or historical identity lookup. Historical activity joins may retain alumni; authentication, recipients, roster, leaderboard, and counts must be active-only.

- [ ] **Step 2: Add active filters to active-only Supabase queries**

Add `.eq('status', 'active')` directly to `students` queries. For nested joins, use an inner students relation and filter `students.status = active`. Correct the admin dashboard count from `students_data` to the canonical `students` table plus the active filter.

- [ ] **Step 3: Block alumni authentication explicitly**

In `supabaseAuthAdapter`, select `status` and reject a student profile unless it equals `active`. In `localAuthAdapter`, treat missing legacy status as active but reject explicit `graduated`:

```js
if ((student.status || 'active') !== 'active') return null;
```

- [ ] **Step 4: Preserve historical activity access**

Do not filter identity joins used solely to render old activity records. Confirm an admin can still inspect existing activities linked to an alumni student ID.

- [ ] **Step 5: Use active academic-year configuration in student labels**

Add `ACADEMIC_YEAR_CONFIG: 'academic_year_config'` to `KEYS` and `configCache`, include it in `initializeConfig()`, and expose async `ConfigRepository.getAcademicYearConfig()` returning the cached object or `null`. In student dashboard/profile, prefer its `academicYear` and `semester`; retain the current date-derived calculation only when the setting is absent. Convert `Ganjil` to July 1–December 31 of the first year and `Genap` to January 1–June 30 of the second year.

- [ ] **Step 6: Run audit, lint, and build**

Run:

```bash
rg -n "from\(['\"]students_data['\"]\)" src
npm run lint
npm run build
npm test
```

Expected: no runtime query references `students_data`; ESLint, build, and tests succeed. Any unrelated pre-existing lint failures must be recorded separately with exact file and rule.

- [ ] **Step 7: Commit**

```bash
git add src/services src/pages/teacher/reports/ReportsMobile.jsx src/pages/admin/dashboard/DashboardMobile.jsx
git commit -m "fix: exclude alumni from active student features"
```

---

### Task 9: End-to-End Verification and Release Notes

**Files:**
- Modify: `src/data/changelog.js`
- Modify: `README.md` only if it already documents database setup; otherwise leave it unchanged.

**Interfaces:**
- Consumes: completed feature
- Produces: verified release candidate

- [ ] **Step 1: Add a concise changelog entry**

Document: pemetaan kenaikan kelas, status alumni, penggantian wali, pratinjau, and atomic safety. Do not claim automatic rollback from the UI; attribute atomicity to the database transaction.

- [ ] **Step 2: Run complete automated verification**

Run:

```bash
npm test
npm run lint
npm run build
git diff --check
```

Expected: tests and build pass, lint has no new errors, and diff check is clean.

- [ ] **Step 3: Execute mobile acceptance scenario**

Using development data:

1. Map 5A to 6B.
2. Override one 5A student to stay in 5A.
3. Map 6A to Lulus.
4. Replace the wali for 6B.
5. Confirm preview counts.
6. Execute using the typed academic year.
7. Verify students, alumni, wali, configuration, login rejection, leaderboard exclusion, and historical activities.
8. Attempt the same year again and verify rejection.

Expected: every item matches the design and no partial mutation occurs.

- [ ] **Step 4: Review database safety**

Inspect the deployed function privileges and confirm only `anon` and `authenticated` can execute it, `public` cannot, and `search_path` is fixed. Confirm arbitrary class/student IDs are rejected. Record the accepted limitation that anon access cannot verify the app's locally stored Admin role.

- [ ] **Step 5: Commit**

```bash
git add src/data/changelog.js README.md
git commit -m "docs: document class promotion feature"
```

If `README.md` is unchanged, omit it from `git add`.
