const normalizeDestination = (destination, sourceClassId) => {
  if (destination?.type === 'class' && destination.classId) {
    return { destinationType: 'class', classId: destination.classId };
  }

  if (destination?.type === 'stay') {
    return { destinationType: 'stay', classId: sourceClassId };
  }

  if (destination?.type === 'graduate') {
    return { destinationType: 'graduate', classId: null };
  }

  return { destinationType: 'unresolved', classId: null };
};

export const validateAcademicYear = (value) => {
  const match = /^(\d{4})\/(\d{4})$/.exec(value || '');
  return Boolean(match && Number(match[2]) === Number(match[1]) + 1);
};

export const buildStudentAssignments = ({ students, mappings, exceptions }) =>
  students.map(({ id: studentId, classId: sourceClassId }) => ({
    studentId,
    sourceClassId,
    ...normalizeDestination(exceptions[studentId] ?? mappings[sourceClassId], sourceClassId)
  }));

export const validatePromotion = ({ assignments, homeroomAssignments, activeStudentIds }) => {
  const errors = new Set();
  const activeIds = new Set(activeStudentIds);
  const assignmentCounts = new Map();
  const teacherIds = new Set();

  for (const { studentId, destinationType } of assignments) {
    if (!activeIds.has(studentId)) {
      errors.add('UNEXPECTED_STUDENT_ASSIGNMENT');
      continue;
    }

    assignmentCounts.set(studentId, (assignmentCounts.get(studentId) ?? 0) + 1);
    if (destinationType === 'unresolved') errors.add('UNRESOLVED_DESTINATION');
  }

  for (const studentId of activeIds) {
    const count = assignmentCounts.get(studentId) ?? 0;
    if (count === 0) errors.add('MISSING_STUDENT_ASSIGNMENT');
    if (count > 1) errors.add('DUPLICATE_STUDENT_ASSIGNMENT');
  }

  for (const { teacherId } of homeroomAssignments) {
    if (!teacherId) continue;
    if (teacherIds.has(teacherId)) errors.add('DUPLICATE_HOMEROOM_TEACHER');
    teacherIds.add(teacherId);
  }

  return { valid: errors.size === 0, errors: [...errors] };
};

export const summarizePromotion = (assignments) => assignments.reduce(
  (summary, { destinationType }) => {
    if (destinationType === 'class') summary.moved += 1;
    else if (destinationType === 'stay') summary.stayed += 1;
    else if (destinationType === 'graduate') summary.graduated += 1;
    else summary.unresolved += 1;
    return summary;
  },
  { moved: 0, stayed: 0, graduated: 0, unresolved: 0 }
);
