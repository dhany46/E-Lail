import { supabase } from '../lib/supabaseClient';

// --- Main Actions ---

/**
 * Send a message to a class or specific student
 * Automatically deletes old messages for the same target
 * @param {Object} messageData 
 * @param {string} messageData.teacher_id
 * @param {string} messageData.target_type - 'class' | 'student'
 * @param {string} messageData.target_id - Class Name or Student ID
 * @param {string} messageData.content
 * @param {string} [messageData.student_name] - Optional name for UI history
 */
export const sendMessage = async ({ teacher_id, target_type, target_id, content, student_name }) => {
    // Step 1: Delete old messages for the same target
    const { error: deleteError } = await supabase
        .from('teacher_messages')
        .delete()
        .eq('target_type', target_type)
        .eq('target_id', target_id);

    if (deleteError) {
        console.error("Error deleting old messages:", deleteError);
        // Continue anyway to insert new message
    }

    // Step 2: Insert new message
    const { data, error } = await supabase
        .from('teacher_messages')
        .insert({
            teacher_id,
            target_type,
            target_id,
            content,
            student_name
        })
        .select()
        .single();

    if (error) {
        console.error("Error sending message:", error);
        return { success: false, error: error.message };
    }
    return { success: true, data };
};

/**
 * Get messages relevant for a student
 * 1. Broadcasts to their class
 * 2. Personal messages to their ID
 */
export const getStudentMessages = async (studentId, className) => {
    const { data, error } = await supabase
        .from('teacher_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

    if (error) {
        console.error("Error fetching student messages:", error);
        return [];
    }

    // Client-side filter: messages for this class OR for this specific student
    const relevantMessages = (data || []).filter(msg => {
        const isClassBroadcast = msg.target_type === 'class' && msg.target_id === className;
        const isPersonalMessage = msg.target_type === 'student' && msg.target_id === studentId;
        return isClassBroadcast || isPersonalMessage;
    });

    return relevantMessages;
};
