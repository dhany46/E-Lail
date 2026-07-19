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

test('rejects unresolved student destinations', () => {
  const result = validatePromotion({
    activeStudentIds: ['s1'],
    assignments: [{ studentId: 's1', destinationType: 'unresolved', classId: null }],
    homeroomAssignments: []
  });

  assert.deepEqual(result, { valid: false, errors: ['UNRESOLVED_DESTINATION'] });
});
