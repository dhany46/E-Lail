import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPromotionPreview,
  executePromotion,
  getPromotionSetup
} from './academicPromotionService.js';

test('buildPromotionPreview delegates assignment, summary, and validation to promotion rules', () => {
  const result = buildPromotionPreview({
    students: [{ id: 'student-1', classId: 'class-1' }],
    mappings: { 'class-1': { type: 'class', classId: 'class-2' } },
    exceptions: {},
    homeroomAssignments: [{ classId: 'class-2', teacherId: 'teacher-1' }]
  });

  assert.deepEqual(result, {
    assignments: [{
      studentId: 'student-1',
      sourceClassId: 'class-1',
      destinationType: 'class',
      classId: 'class-2'
    }],
    summary: { moved: 1, stayed: 0, graduated: 0, unresolved: 0 },
    validation: { valid: true, errors: [] }
  });
});

test('executePromotion sends the payload through the promote_students RPC', async () => {
  const calls = [];
  const client = {
    rpc: async (...args) => {
      calls.push(args);
      return { data: { promoted: 1 }, error: null };
    }
  };
  const payload = {
    academicYear: '2026/2027',
    semester: 'Genap',
    studentAssignments: [{ studentId: 'student-1', destinationType: 'graduate', classId: null }],
    homeroomAssignments: []
  };

  const result = await executePromotion(payload, client);

  assert.deepEqual(calls, [[
    'promote_students',
    {
      p_academic_year: '2026/2027',
      p_semester: 'Genap',
      p_student_assignments: payload.studentAssignments,
      p_homeroom_assignments: payload.homeroomAssignments
    }
  ]]);
  assert.deepEqual(result, { success: true, data: { promoted: 1 } });
});

test('executePromotion returns the RPC error message', async () => {
  const client = {
    rpc: async () => ({ data: null, error: new Error('PROMOTION_ALREADY_EXECUTED') })
  };

  const result = await executePromotion({
    academicYear: '2026/2027',
    semester: 'Genap',
    studentAssignments: [],
    homeroomAssignments: []
  }, client);

  assert.deepEqual(result, { success: false, error: 'PROMOTION_ALREADY_EXECUTED' });
});

test('getPromotionSetup reads active promotion data and maps class ids', async () => {
  const calls = [];
  const resultFor = (table, selectedColumns) => {
    if (table === 'classes') return { data: [{ id: 'class-1', name: '1A', level: '1' }], error: null };
    if (table === 'students') return {
      data: [{ id: 'student-1', nis: '001', name: 'Ayu', class_id: 'class-1', status: 'active' }],
      error: null
    };
    if (table === 'teachers') return {
      data: [{ id: 'teacher-1', name: 'Budi', niy: '002', class_id: 'class-1', role: 'Wali Kelas' }],
      error: null
    };
    assert.equal(table, 'app_settings');
    assert.equal(selectedColumns, 'value');
    return { data: { value: { lastPromotionYear: '2025/2026' } }, error: null };
  };
  const client = {
    from: (table) => ({
      select: (columns) => {
        calls.push([table, 'select', columns]);
        if (table === 'classes') return Promise.resolve(resultFor(table, columns));
        return {
          eq: (column, value) => {
            calls.push([table, 'eq', column, value]);
            if (table === 'app_settings') {
              return {
                maybeSingle: async () => {
                  calls.push([table, 'maybeSingle']);
                  return resultFor(table, columns);
                }
              };
            }
            return Promise.resolve(resultFor(table, columns));
          }
        };
      }
    })
  };

  const setup = await getPromotionSetup(client);

  assert.deepEqual(calls, [
    ['classes', 'select', 'id,name,level'],
    ['students', 'select', 'id,nis,name,class_id,status'],
    ['students', 'eq', 'status', 'active'],
    ['teachers', 'select', 'id,name,niy,class_id,role'],
    ['teachers', 'eq', 'role', 'Wali Kelas'],
    ['app_settings', 'select', 'value'],
    ['app_settings', 'eq', 'key', 'academic_year_config'],
    ['app_settings', 'maybeSingle']
  ]);
  assert.deepEqual(setup, {
    classes: [{ id: 'class-1', name: '1A', level: '1' }],
    students: [{ id: 'student-1', nis: '001', name: 'Ayu', classId: 'class-1', status: 'active' }],
    homeroomTeachers: [{
      id: 'teacher-1',
      name: 'Budi',
      niy: '002',
      classId: 'class-1',
      role: 'Wali Kelas'
    }],
    config: { lastPromotionYear: '2025/2026' }
  });
});
