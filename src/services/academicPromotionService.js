import {
  buildStudentAssignments,
  summarizePromotion,
  validatePromotion
} from '../features/classPromotion/promotionRules.js';

const getDefaultClient = async () => {
  const { supabase } = await import('../lib/supabaseClient.js');
  return supabase;
};

const requireData = ({ data, error }) => {
  if (error) throw error;
  return data;
};

const mapClassId = ({ class_id: classId, ...record }) => ({ ...record, classId });

export const getPromotionSetup = async (injectedClient) => {
  const client = injectedClient ?? await getDefaultClient();
  const [classesResult, studentsResult, homeroomTeachersResult, configResult] = await Promise.all([
    client.from('classes').select('id,name,level'),
    client.from('students').select('id,nis,name,class_id,status').eq('status', 'active'),
    client.from('teachers').select('id,name,niy,class_id,role').eq('role', 'Wali Kelas'),
    client.from('app_settings').select('value').eq('key', 'academic_year_config').maybeSingle()
  ]);

  const classes = requireData(classesResult) ?? [];
  const students = (requireData(studentsResult) ?? []).map(mapClassId);
  const homeroomTeachers = (requireData(homeroomTeachersResult) ?? []).map(mapClassId);
  const config = requireData(configResult)?.value ?? null;

  return { classes, students, homeroomTeachers, config };
};

export const buildPromotionPreview = ({ students, mappings, exceptions, homeroomAssignments }) => {
  const assignments = buildStudentAssignments({ students, mappings, exceptions });
  const summary = summarizePromotion(assignments);
  const validation = validatePromotion({
    assignments,
    homeroomAssignments,
    activeStudentIds: students.map(({ id }) => id)
  });

  return { assignments, summary, validation };
};

export const executePromotion = async (payload, injectedClient) => {
  const client = injectedClient ?? await getDefaultClient();
  const { data, error } = await client.rpc('promote_students', {
    p_academic_year: payload.academicYear,
    p_semester: payload.semester,
    p_student_assignments: payload.studentAssignments,
    p_homeroom_assignments: payload.homeroomAssignments
  });

  if (error) return { success: false, error: error.message };
  return { success: true, data };
};
