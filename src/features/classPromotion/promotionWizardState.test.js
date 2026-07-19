import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialMappings,
  getStudentDestination,
  updateClassMapping,
  updateStudentException
} from './promotionWizardState.js';

test('initial mappings graduate active level 6 classes and leave other levels unresolved', () => {
  const mappings = createInitialMappings({
    classes: [
      { id: 'class-5', level: '5' },
      { id: 'class-6', level: 6 },
      { id: 'empty-class-6', level: '6' }
    ],
    students: [
      { id: 'student-5', classId: 'class-5' },
      { id: 'student-6', classId: 'class-6' }
    ]
  });

  assert.deepEqual(mappings, {
    'class-5': { type: 'unresolved', classId: null },
    'class-6': { type: 'graduate', classId: null }
  });
});

test('student exception is removed when it matches the class mapping', () => {
  const result = updateStudentException({
    exceptions: {
      'student-1': { type: 'graduate', classId: null },
      'student-2': { type: 'stay', classId: null }
    },
    studentId: 'student-1',
    destination: { type: 'class', classId: 'class-6' },
    classMapping: { type: 'class', classId: 'class-6' }
  });

  assert.deepEqual(result, {
    'student-2': { type: 'stay', classId: null }
  });
});

test('student exception is retained when it differs from the class mapping', () => {
  const result = updateStudentException({
    exceptions: {},
    studentId: 'student-1',
    destination: { type: 'graduate', classId: null },
    classMapping: { type: 'class', classId: 'class-6' }
  });

  assert.deepEqual(result, {
    'student-1': { type: 'graduate', classId: null }
  });
});

test('changing a class mapping removes matching overrides for its students', () => {
  const result = updateClassMapping({
    mappings: {
      'class-5': { type: 'unresolved', classId: null }
    },
    exceptions: {
      'student-1': { type: 'class', classId: 'class-6' },
      'student-2': { type: 'graduate', classId: null },
      'student-other': { type: 'class', classId: 'class-6' }
    },
    classId: 'class-5',
    studentIds: ['student-1', 'student-2'],
    destination: { type: 'class', classId: 'class-6' }
  });

  assert.deepEqual(result, {
    mappings: {
      'class-5': { type: 'class', classId: 'class-6' }
    },
    exceptions: {
      'student-2': { type: 'graduate', classId: null },
      'student-other': { type: 'class', classId: 'class-6' }
    }
  });
});

test('student destination requires an explicit choice while its class is unresolved', () => {
  assert.equal(getStudentDestination({
    exception: undefined,
    classMapping: { type: 'unresolved', classId: null }
  }), null);

  assert.deepEqual(getStudentDestination({
    exception: undefined,
    classMapping: { type: 'class', classId: 'class-6' }
  }), { type: 'class', classId: 'class-6' });

  assert.deepEqual(getStudentDestination({
    exception: { type: 'graduate', classId: null },
    classMapping: { type: 'class', classId: 'class-6' }
  }), { type: 'graduate', classId: null });
});
