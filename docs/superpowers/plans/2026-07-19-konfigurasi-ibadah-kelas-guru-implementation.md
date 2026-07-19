# Teacher-Class Worship Configuration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Allow admin to maintain independent student and teacher worship lists while members of the single designated teacher class continue using the existing student input page.

**Architecture:** Add a database-enforced teacher-class marker and an atomic RPC for moving it. Extend the existing configuration repository and worship selectors with an explicit `student | teacher` audience, then make admin tabs and the student input page choose that audience without changing routes or stored activity rows.

**Tech Stack:** React 19, Vite 5, Supabase/PostgreSQL, Tailwind CSS, Node.js built-in test runner.

## Global Constraints

- Keep the existing login roles, routes, input page, activity row format, history, reports, and leaderboard behavior.
- Permit at most one class with `is_teacher_class = true`; enforce this in PostgreSQL as well as the UI.
- Initialize teacher settings once from a deep copy of current student settings, then keep both settings independent.
- Use student settings as a read-only fallback when class resolution or teacher settings loading fails; fallback must never overwrite teacher settings.
- Do not report an admin save as successful until Supabase confirms it.
- Preserve the existing untracked `.superpowers/` directory and all unrelated user changes.

---

## File Map

- Create `supabase/migrations/202607190005_add_teacher_class.sql`: class marker, unique constraint, atomic setter RPC.
- Create `src/services/classAudienceService.js`: pure audience mapping plus Supabase-backed class marker operations.
- Create `src/services/classAudienceService.test.js`: service contract and query-chain tests.
- Modify `src/services/studentDataService.js`: preserve class marker in class CRUD payloads/results.
- Modify `src/services/storage/repositories/configRepository.js`: teacher settings key and confirmed async load/save/initialize methods.
- Create `src/services/storage/repositories/configRepository.test.js`: independent configuration and initialization tests.
- Modify `src/utils/worshipConfig.js`: accept an audience in every configuration selector.
- Create `src/utils/worshipConfig.test.js`: audience selection and fallback tests.
- Modify `src/pages/admin/classes/ClassesMobile.jsx`: designate or move the teacher class with confirmation.
- Modify `src/pages/admin/worship-points/WorshipPointsMobile.jsx`: student/teacher tabs and confirmed saves.
- Modify `src/pages/student/input/InputMobile.jsx`: resolve the current participant audience and render the matching list.

---

### Task 1: Database-Enforced Teacher Class

**Files:**
- Create: `supabase/migrations/202607190005_add_teacher_class.sql`
- Create: `src/services/classAudienceService.js`
- Test: `src/services/classAudienceService.test.js`
- Modify: `src/services/studentDataService.js`

**Interfaces:**
- Produces: `WORSHIP_AUDIENCE = { STUDENT: 'student', TEACHER: 'teacher' }`.
- Produces: `audienceFromClass(classRow) -> 'student' | 'teacher'`.
- Produces: `getStudentWorshipAudience(studentId) -> Promise<'student' | 'teacher'>`.
- Produces: `setTeacherClass(classId) -> Promise<{ success: boolean, data?: object, error?: string }>`.

- [ ] **Step 1: Write failing service tests**

```js
// src/services/classAudienceService.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORSHIP_AUDIENCE,
  audienceFromClass,
  createClassAudienceService
} from './classAudienceService.js';

test('audienceFromClass returns teacher only for an explicitly marked class', () => {
  assert.equal(audienceFromClass({ is_teacher_class: true }), WORSHIP_AUDIENCE.TEACHER);
  assert.equal(audienceFromClass({ is_teacher_class: false }), WORSHIP_AUDIENCE.STUDENT);
  assert.equal(audienceFromClass(null), WORSHIP_AUDIENCE.STUDENT);
});

test('getStudentWorshipAudience falls back to student when lookup fails', async () => {
  const service = createClassAudienceService({
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: null, error: new Error('offline') }) }) })
    })
  });
  assert.equal(await service.getStudentWorshipAudience('student-1'), WORSHIP_AUDIENCE.STUDENT);
});

test('setTeacherClass calls the atomic RPC', async () => {
  const calls = [];
  const service = createClassAudienceService({
    rpc: async (name, args) => {
      calls.push([name, args]);
      return { data: { id: 'class-2', is_teacher_class: true }, error: null };
    }
  });
  const result = await service.setTeacherClass('class-2');
  assert.deepEqual(calls, [['set_teacher_class', { target_class_id: 'class-2' }]]);
  assert.equal(result.success, true);
});
```

- [ ] **Step 2: Run the tests and verify the expected failure**

Run: `npm test -- src/services/classAudienceService.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `classAudienceService.js`.

- [ ] **Step 3: Add the migration**

```sql
-- supabase/migrations/202607190005_add_teacher_class.sql
alter table public.classes
  add column if not exists is_teacher_class boolean not null default false;

create unique index if not exists classes_single_teacher_class_idx
  on public.classes (is_teacher_class)
  where is_teacher_class = true;

create or replace function public.set_teacher_class(target_class_id uuid)
returns public.classes
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_class public.classes;
begin
  if not exists (select 1 from public.classes where id = target_class_id) then
    raise exception 'Class % does not exist', target_class_id using errcode = 'P0002';
  end if;

  update public.classes
     set is_teacher_class = false
   where is_teacher_class = true
     and id <> target_class_id;

  update public.classes
     set is_teacher_class = true
   where id = target_class_id
   returning * into selected_class;

  return selected_class;
end;
$$;
```

- [ ] **Step 4: Implement the audience service and preserve the marker in class CRUD**

```js
// src/services/classAudienceService.js
import { supabase } from '../lib/supabaseClient.js';

export const WORSHIP_AUDIENCE = Object.freeze({ STUDENT: 'student', TEACHER: 'teacher' });

export const audienceFromClass = classRow =>
  classRow?.is_teacher_class === true ? WORSHIP_AUDIENCE.TEACHER : WORSHIP_AUDIENCE.STUDENT;

export const createClassAudienceService = client => ({
  async getStudentWorshipAudience(studentId) {
    if (!studentId) return WORSHIP_AUDIENCE.STUDENT;
    const { data, error } = await client
      .from('students')
      .select('classes!class_id(is_teacher_class)')
      .eq('id', studentId)
      .single();
    if (error) {
      console.error('[ClassAudience] Student class lookup failed:', error);
      return WORSHIP_AUDIENCE.STUDENT;
    }
    return audienceFromClass(data?.classes);
  },

  async setTeacherClass(classId) {
    const { data, error } = await client.rpc('set_teacher_class', { target_class_id: classId });
    return error ? { success: false, error: error.message } : { success: true, data };
  }
});

const service = createClassAudienceService(supabase);
export const getStudentWorshipAudience = service.getStudentWorshipAudience;
export const setTeacherClass = service.setTeacherClass;
```

In `src/services/studentDataService.js`, keep `getClasses()` selecting all fields, add `is_teacher_class: classData.isTeacherClass === true` to `addClass`, and add this guarded assignment to `updateClass`:

```js
if (classData.isTeacherClass !== undefined) {
  updatePayload.is_teacher_class = classData.isTeacherClass;
}
```

- [ ] **Step 5: Run focused tests and lint**

Run: `npm test -- src/services/classAudienceService.test.js`

Expected: 3 tests PASS.

Run: `npx eslint src/services/classAudienceService.js src/services/classAudienceService.test.js src/services/studentDataService.js`

Expected: exit code 0.

- [ ] **Step 6: Commit**

```bash
git add supabase/migrations/202607190005_add_teacher_class.sql src/services/classAudienceService.js src/services/classAudienceService.test.js src/services/studentDataService.js
git commit -m "feat: designate a single teacher class"
```

---

### Task 2: Independent Student and Teacher Configuration Storage

**Files:**
- Modify: `src/services/storage/repositories/configRepository.js`
- Test: `src/services/storage/repositories/configRepository.test.js`

**Interfaces:**
- Consumes: audience strings `'student' | 'teacher'`.
- Produces: `ConfigRepository.getWorshipSettings(audience)`.
- Produces: `ConfigRepository.saveWorshipSettings(settings, audience) -> Promise<boolean>`.
- Produces: `ConfigRepository.initializeTeacherWorshipSettings() -> Promise<Array>`; throws when persistence fails.
- Produces: matching sync getter `ConfigRepositorySync.getWorshipSettings(audience)` for render-time reads only.

- [ ] **Step 1: Add failing repository tests using an injected repository factory**

```js
// src/services/storage/repositories/configRepository.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorshipSettingsStore } from './configRepository.js';

test('teacher initialization deep-copies student settings exactly once', async () => {
  const writes = [];
  const db = new Map([['worship_points_settings', [{ id: 'wajib', items: [{ id: 'subuh' }] }]]]);
  const store = createWorshipSettingsStore({
    read: async key => db.get(key) ?? null,
    write: async (key, value) => { writes.push([key, value]); db.set(key, value); return true; }
  });

  const teacher = await store.initializeTeacherWorshipSettings();
  teacher[0].items[0].id = 'changed-locally';
  assert.equal(db.get('worship_points_settings')[0].items[0].id, 'subuh');
  assert.equal(writes.length, 1);
  await store.initializeTeacherWorshipSettings();
  assert.equal(writes.length, 1);
});

test('failed teacher initialization rejects and does not claim success', async () => {
  const store = createWorshipSettingsStore({
    read: async key => key === 'worship_points_settings' ? [{ id: 'wajib', items: [] }] : null,
    write: async () => false
  });
  await assert.rejects(store.initializeTeacherWorshipSettings, /teacher worship settings/i);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/services/storage/repositories/configRepository.test.js`

Expected: FAIL because `createWorshipSettingsStore` is not exported.

- [ ] **Step 3: Add the teacher key, cache entry, and audience-aware store**

Add `TEACHER_WORSHIP_SETTINGS: 'teacher_worship_points_settings'` to `KEYS`, include it in `configCache`, `initializeConfig()`, and the batch query mapping. Add:

```js
const worshipKeyForAudience = audience =>
  audience === 'teacher' ? KEYS.TEACHER_WORSHIP_SETTINGS : KEYS.WORSHIP_SETTINGS;

const cloneSettings = settings => structuredClone(settings || []);

export const createWorshipSettingsStore = ({ read, write }) => ({
  async getWorshipSettings(audience = 'student') {
    return read(worshipKeyForAudience(audience));
  },
  async saveWorshipSettings(settings, audience = 'student') {
    return write(worshipKeyForAudience(audience), cloneSettings(settings));
  },
  async initializeTeacherWorshipSettings() {
    const existing = await read(KEYS.TEACHER_WORSHIP_SETTINGS);
    if (existing) return cloneSettings(existing);
    const studentSettings = await read(KEYS.WORSHIP_SETTINGS);
    const initial = cloneSettings(studentSettings || []);
    if (!await write(KEYS.TEACHER_WORSHIP_SETTINGS, initial)) {
      throw new Error('Failed to initialize teacher worship settings');
    }
    return cloneSettings(initial);
  }
});
```

Wire `ConfigRepository` to the same semantics using cache-aware reads and `saveSettingToDB`. Update `ConfigRepositorySync.getWorshipSettings(audience = 'student')` to select the matching key and matching localStorage fallback. Keep teacher fallback read-only: if the teacher key is absent, return the student value without writing it.

- [ ] **Step 4: Run focused tests and lint**

Run: `npm test -- src/services/storage/repositories/configRepository.test.js`

Expected: 2 tests PASS.

Run: `npx eslint src/services/storage/repositories/configRepository.js src/services/storage/repositories/configRepository.test.js`

Expected: exit code 0.

- [ ] **Step 5: Commit**

```bash
git add src/services/storage/repositories/configRepository.js src/services/storage/repositories/configRepository.test.js
git commit -m "feat: store teacher worship settings independently"
```

---

### Task 3: Audience-Aware Worship Selectors

**Files:**
- Modify: `src/utils/worshipConfig.js`
- Test: `src/utils/worshipConfig.test.js`
- Modify: `src/services/activityService.jsx`

**Interfaces:**
- Consumes: `ConfigRepositorySync.getWorshipSettings(audience)`.
- Produces: `getWorshipCategories(includeArchived = false, audience = 'student')`.
- Produces: `getPrayers(audience)`, `getSunnahWorships(audience)`, `getAdditionalWorships(audience)`, `getTadarusConfig(audience)`, `getCustomCategories(audience)`, and `getAllWorshipCategories(includeArchived, audience)`.

- [ ] **Step 1: Write failing selector tests**

```js
// src/utils/worshipConfig.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeWorshipCategories } from './worshipConfig.js';

test('mergeWorshipCategories keeps audience-specific labels and points', () => {
  const defaults = [{ id: 'wajib', title: 'Ibadah Wajib', items: [{ id: 'subuh', label: 'Subuh', points: 20 }] }];
  const teacher = [{ id: 'wajib', title: 'Ibadah Guru', items: [{ id: 'subuh', label: 'Refleksi Subuh', points: 30 }] }];
  const result = mergeWorshipCategories(defaults, teacher, true);
  assert.equal(result[0].title, 'Ibadah Guru');
  assert.equal(result[0].items[0].points, 30);
});

test('mergeWorshipCategories filters archived and hidden items for input', () => {
  const saved = [{ id: 'custom', title: 'Guru', items: [
    { id: 'active', label: 'Aktif', points: 5 },
    { id: 'hidden', label: 'Tersembunyi', points: 5, isHidden: true }
  ] }];
  assert.deepEqual(mergeWorshipCategories([], saved, false)[0].items.map(item => item.id), ['active']);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/utils/worshipConfig.test.js`

Expected: FAIL because `mergeWorshipCategories` is not exported.

- [ ] **Step 3: Extract the current merge logic and thread audience through selectors**

Extract the body currently embedded in `getWorshipCategories` into:

```js
export const mergeWorshipCategories = (defaults, savedData, includeArchived = false) => {
  // Move the existing default/category/item merge here unchanged, using the
  // supplied defaults and savedData rather than reading storage internally.
  // Return archived/hidden filtering exactly as getWorshipCategories does today.
};

export const getWorshipCategories = (includeArchived = false, audience = 'student') => {
  const savedData = ConfigRepositorySync.getWorshipSettings(audience);
  return mergeWorshipCategories(DEFAULT_CATEGORIES, savedData, includeArchived);
};
```

Update every selector named in **Interfaces** to pass the audience through. Update `activityService.jsx` calls to use default student audience so history behavior remains unchanged.

- [ ] **Step 4: Run selector tests and existing suite**

Run: `npm test -- src/utils/worshipConfig.test.js`

Expected: 2 tests PASS.

Run: `npm test`

Expected: all tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/worshipConfig.js src/utils/worshipConfig.test.js src/services/activityService.jsx
git commit -m "feat: select worship activities by audience"
```

---

### Task 4: Teacher-Class Controls in Class Management

**Files:**
- Modify: `src/pages/admin/classes/ClassesMobile.jsx`

**Interfaces:**
- Consumes: `setTeacherClass(classId)` from `classAudienceService.js`.
- Consumes: `classes[].is_teacher_class` from `getClasses()`.

- [ ] **Step 1: Add teacher-class state and action with confirmation**

Import `setTeacherClass`, add `teacherClassModal`, and use this handler:

```js
const confirmSetTeacherClass = async () => {
  const result = await setTeacherClass(teacherClassModal.classId);
  if (!result.success) {
    alert(`Gagal menetapkan kelas guru: ${result.error}`);
    return;
  }
  setTeacherClassModal({ isOpen: false, classId: null, className: '' });
  await loadData();
};
```

Add a button to each expanded class card. Its active copy is `Kelas Guru` with a distinct slate badge; inactive copy is `Jadikan Kelas Guru`. Clicking an inactive button opens a confirmation whose message names both the selected class and the current teacher class, if one exists. Do not offer an unmark action because the accepted model always moves the designation to another class.

- [ ] **Step 2: Verify class management manually**

Run: `npm run dev`

Expected at `/admin/classes` on mobile width:

- Exactly one class card can display the active `Kelas Guru` badge.
- Selecting another class shows confirmation.
- Confirming refreshes the list and moves the badge.
- Cancelling changes nothing.
- RPC errors leave the modal open and show an error.

- [ ] **Step 3: Run lint and build**

Run: `npx eslint src/pages/admin/classes/ClassesMobile.jsx`

Expected: exit code 0.

Run: `npm run build`

Expected: Vite build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/pages/admin/classes/ClassesMobile.jsx
git commit -m "feat: manage the teacher class designation"
```

---

### Task 5: Student and Teacher Tabs in Worship Settings

**Files:**
- Modify: `src/pages/admin/worship-points/WorshipPointsMobile.jsx`

**Interfaces:**
- Consumes: `ConfigRepository.getWorshipSettings(audience)`.
- Consumes: `ConfigRepository.initializeTeacherWorshipSettings()`.
- Consumes: `ConfigRepository.saveWorshipSettings(settings, audience)`.

- [ ] **Step 1: Replace fire-and-forget auto-save with explicit audience state**

Remove the categories auto-save effect. Add:

```js
const [audience, setAudience] = useState('student');
const [isSaving, setIsSaving] = useState(false);

const serializeCategories = value => value.map(cat => ({
  id: cat.id,
  title: cat.title,
  iconId: cat.iconId,
  colorId: cat.colorId,
  color: cat.color,
  isArchived: cat.isArchived,
  items: cat.items
}));
```

Make the load effect depend on `audience`. For teacher audience, call `initializeTeacherWorshipSettings()`; for student audience, call `getWorshipSettings('student')`. Reuse the existing default/custom category merge and reset `categories`, `originalCategories`, and `isInitialLoad` after each successful switch. If loading fails, show `toast.error('Gagal memuat pengaturan kegiatan')` and restore the previous tab.

- [ ] **Step 2: Add safe tab switching and confirmed save/reset**

If `hasChanges` is true, switching tabs must use the existing confirmation modal and discard only the unsaved draft after confirmation. Replace `handleSave` with:

```js
const handleSave = async () => {
  if (isSaving) return;
  setIsSaving(true);
  try {
    const payload = serializeCategories(categories);
    const success = await ConfigRepository.saveWorshipSettings(payload, audience);
    if (!success) throw new Error('Supabase rejected worship settings save');
    setOriginalCategories(structuredClone(categories));
    setHasChanges(false);
    window.dispatchEvent(new Event('storage'));
    toast.success(`Kegiatan ${audience === 'teacher' ? 'guru' : 'siswa'} tersimpan!`);
  } catch (error) {
    console.error('[WorshipPoints] Save failed:', error);
    toast.error('Pengaturan gagal disimpan');
  } finally {
    setIsSaving(false);
  }
};
```

Make reset change the draft only; it must not call the sync repository. The admin saves the reset with the same explicit Save button.

- [ ] **Step 3: Render the two context tabs**

Above daily target, render two buttons labelled `Kegiatan Siswa` and `Kegiatan Guru`. Give the active tab `bg-indigo-600 text-white`; give the inactive tab `bg-white text-slate-600`. Keep the daily target setting on the student tab only because the specification separates activities, not application-wide target semantics. Disable Save while `isSaving` and show `Menyimpan...`.

- [ ] **Step 4: Verify both independent drafts manually**

Run: `npm run dev`

Expected at `/admin/worship-points` on mobile width:

- First teacher-tab open copies the complete current student list.
- Saving a renamed teacher item does not rename the student item.
- Saving a student item does not modify the teacher tab.
- Switching with unsaved changes requires confirmation.
- Failed save shows an error and preserves the draft.
- The UI never displays success before the request resolves.

- [ ] **Step 5: Run lint, tests, and build**

Run: `npx eslint src/pages/admin/worship-points/WorshipPointsMobile.jsx`

Expected: exit code 0.

Run: `npm test && npm run build`

Expected: all tests PASS and Vite build succeeds.

- [ ] **Step 6: Commit**

```bash
git add src/pages/admin/worship-points/WorshipPointsMobile.jsx
git commit -m "feat: manage student and teacher worship lists"
```

---

### Task 6: Existing Input Page Chooses the Correct Audience

**Files:**
- Modify: `src/pages/student/input/InputMobile.jsx`

**Interfaces:**
- Consumes: `getStudentWorshipAudience(user.id)`.
- Consumes: all audience-aware selectors from `worshipConfig.js`.

- [ ] **Step 1: Resolve the audience before rendering activities**

Add state and an effect near the existing `useAuth()` usage:

```js
const [worshipAudience, setWorshipAudience] = useState('student');
const [isAudienceLoading, setIsAudienceLoading] = useState(true);

useEffect(() => {
  let active = true;
  const resolveAudience = async () => {
    setIsAudienceLoading(true);
    const resolved = await getStudentWorshipAudience(user?.id);
    if (active) {
      setWorshipAudience(resolved);
      setIsAudienceLoading(false);
    }
  };
  resolveAudience();
  return () => { active = false; };
}, [user?.id]);
```

Import `getStudentWorshipAudience`. While `isAudienceLoading`, render the page's existing loading treatment so the student list does not flash before a teacher-class member's list is known.

- [ ] **Step 2: Pass the audience to every selector on the page**

Replace the selector block with:

```js
const prayers = getPrayers(worshipAudience);
const sunnahWorships = getSunnahWorships(worshipAudience);
const additionalWorships = getAdditionalWorships(worshipAudience);
const customCategories = getCustomCategories(worshipAudience);
const allCategories = getAllWorshipCategories(false, worshipAudience);
```

Keep activity submission unchanged. Stored activity titles, types, details, points, metadata, and history queries continue using the existing format.

- [ ] **Step 3: Verify teacher, student, and fallback flows manually**

Run: `npm run dev`

Expected:

- A participant in the marked teacher class sees teacher activities on `/student/input`.
- A participant in any other class sees student activities.
- A participant whose class lookup fails sees student activities after loading.
- Existing submission, duplicate prevention, editing, history, and navigation blocker behavior still works.

- [ ] **Step 4: Run lint, complete tests, and production build**

Run: `npx eslint src/pages/student/input/InputMobile.jsx`

Expected: exit code 0.

Run: `npm test`

Expected: all tests PASS.

Run: `npm run build`

Expected: Vite build succeeds with no unresolved imports.

- [ ] **Step 5: Commit**

```bash
git add src/pages/student/input/InputMobile.jsx
git commit -m "feat: show teacher worship activities in teacher class"
```

---

### Task 7: Final Regression and Acceptance Verification

**Files:**
- Modify only files required to fix failures found by this task.

**Interfaces:**
- Validates all interfaces and acceptance criteria from Tasks 1–6.

- [ ] **Step 1: Apply migrations in the normal project Supabase environment**

Run: `npx supabase db push`

Expected: migration `202607190005_add_teacher_class.sql` applies successfully and the database reports no pending local migration.

- [ ] **Step 2: Run automated verification**

Run: `npm test && npm run lint && npm run build`

Expected: all tests PASS, ESLint exits 0, and Vite build succeeds.

- [ ] **Step 3: Execute the acceptance matrix**

Verify these cases against the migrated environment:

1. Mark class A as teacher class; only A has `is_teacher_class = true`.
2. Move the marker to class B; A becomes false and B becomes true in one completed operation.
3. Open teacher settings for the first time; it matches the current student configuration.
4. Change and save one teacher activity; student settings remain unchanged.
5. Change and save one student activity; teacher settings remain unchanged.
6. Log in as a member of B; existing `/student/input` displays teacher activities.
7. Log in as a member of A or a normal class; the same page displays student activities.
8. Submit one activity from each audience; both appear in existing history/report views with the unchanged activity schema.
9. Archive a configured activity; its historical rows remain visible.
10. Simulate a class/config read failure; the input page uses student settings and teacher settings are not overwritten.

- [ ] **Step 4: Inspect the final diff for scope and secrets**

Run: `git diff HEAD~6 --check`

Expected: no whitespace errors.

Run: `git status --short`

Expected: only intentional changes are present; `.superpowers/` remains untracked and untouched if it was untracked before implementation.

- [ ] **Step 5: Commit any verification-only fixes**

If Step 2 or Step 3 required a correction, stage only those correction files and commit:

```bash
git commit -m "fix: complete teacher worship configuration verification"
```

If no correction was needed, do not create an empty commit.
