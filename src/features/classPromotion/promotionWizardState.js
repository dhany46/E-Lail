const destinationsMatch = (left, right) =>
  left?.type === right?.type && (left?.classId ?? null) === (right?.classId ?? null);

export const createInitialMappings = ({ classes, students }) => {
  const activeClassIds = new Set(students.map(({ classId }) => classId));

  return classes.reduce((mappings, currentClass) => {
    if (!activeClassIds.has(currentClass.id)) return mappings;

    mappings[currentClass.id] = String(currentClass.level) === '6'
      ? { type: 'graduate', classId: null }
      : { type: 'unresolved', classId: null };
    return mappings;
  }, {});
};

export const getStudentDestination = ({ exception, classMapping }) => {
  const destination = exception ?? classMapping;
  return destination?.type === 'unresolved' ? null : destination ?? null;
};

export const updateClassMapping = ({
  mappings,
  exceptions,
  classId,
  studentIds,
  destination
}) => {
  const nextExceptions = { ...exceptions };

  for (const studentId of studentIds) {
    if (destinationsMatch(nextExceptions[studentId], destination)) {
      delete nextExceptions[studentId];
    }
  }

  return {
    mappings: { ...mappings, [classId]: destination },
    exceptions: nextExceptions
  };
};

export const updateStudentException = ({
  exceptions,
  studentId,
  destination,
  classMapping
}) => {
  const nextExceptions = { ...exceptions };

  if (destinationsMatch(destination, classMapping)) {
    delete nextExceptions[studentId];
  } else {
    nextExceptions[studentId] = destination;
  }

  return nextExceptions;
};
