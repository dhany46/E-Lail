/**
 * Local Auth Adapter
 * 
 * Implements Supabase-like auth interface using localStorage.
 * Easy to swap with real Supabase adapter for production.
 */

const AUTH_USERS_KEY = 'auth_users';
const AUTH_SESSION_KEY = 'auth_session';

// Default admin/guru accounts
const DEFAULT_USERS = [
  { id: 'admin-001', email: 'admin@admin.com', role: 'Admin', name: 'Administrator' },
  { id: 'guru-001', email: 'guru@sekolah.com', role: 'Guru', name: 'Guru Demo' },
];

/**
 * Initialize auth storage with default users
 */
const initializeAuthStorage = () => {
  const existing = localStorage.getItem(AUTH_USERS_KEY);
  if (!existing) {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(DEFAULT_USERS));
  }
};

/**
 * Get all registered users
 */
const getUsers = () => {
  try {
    const users = localStorage.getItem(AUTH_USERS_KEY);
    return users ? JSON.parse(users) : [];
  } catch (e) {
    console.error('[Auth] Error reading users:', e);
    return [];
  }
};

/**
 * Save users to storage
 */
const saveUsers = (users) => {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
};

/**
 * Get current session
 */
const getSession = () => {
  try {
    const session = localStorage.getItem(AUTH_SESSION_KEY);
    return session ? JSON.parse(session) : null;
  } catch (e) {
    console.error('[Auth] Error reading session:', e);
    return null;
  }
};

/**
 * Save session
 */
const saveSession = (session) => {
  if (session) {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(AUTH_SESSION_KEY);
  }
};

// Auth state change subscribers
let authSubscribers = [];

/**
 * Notify subscribers of auth state change
 */
const notifyAuthChange = (event, session) => {
  authSubscribers.forEach(callback => {
    try {
      callback(event, session);
    } catch (e) {
      console.error('[Auth] Subscriber error:', e);
    }
  });
};

/**
 * Local Auth Adapter - Supabase-like interface
 */
export const localAuthAdapter = {
  /**
   * Initialize the auth system
   */
  initialize: () => {
    initializeAuthStorage();
  },

  /**
   * Sign in with email (for Admin/Guru)
   * @param {{ email: string }} credentials
   * @returns {Promise<{ data: { user, session }, error: Error | null }>}
   */
  signInWithEmail: async ({ email }) => {
    try {
      initializeAuthStorage();
      const users = getUsers();

      // Check in standard auth users (Admin)
      let user = users.find(u =>
        u.email?.toLowerCase() === email?.toLowerCase() &&
        (u.role === 'Admin' || u.role === 'Guru')
      );

      // If not found in auth_users, check in teachers_data
      if (!user) {
        const teachersData = localStorage.getItem('teachers_data');
        if (teachersData) {
          try {
            const teachers = JSON.parse(teachersData);
            const teacher = teachers.find(t => t.email?.toLowerCase() === email?.toLowerCase());

            if (teacher) {
              user = {
                id: teacher.id || `guru_${Date.now()}`,
                email: teacher.email,
                name: teacher.name,
                role: 'Guru',
                class: teacher.class, // Important: assigned class
                niy: teacher.niy,
                photo: teacher.photo,
                color: teacher.color
              };
            }
          } catch (e) {
            console.error('[Auth] Error parsing teachers_data:', e);
          }
        }
      }

      if (!user) {
        return {
          data: { user: null, session: null },
          error: new Error('Email tidak ditemukan atau tidak memiliki akses.')
        };
      }

      const session = {
        user,
        access_token: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        expires_at: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      };

      saveSession(session);
      notifyAuthChange('SIGNED_IN', session);

      return { data: { user, session }, error: null };
    } catch (e) {
      return { data: { user: null, session: null }, error: e };
    }
  },

  /**
   * Sign in with NIS (for Siswa)
   * @param {{ nis: string }} credentials
   * @returns {Promise<{ data: { user, session }, error: Error | null }>}
   */
  signInWithNIS: async ({ nis }) => {
    try {
      // First check students_data (from admin input)
      const studentsData = localStorage.getItem('students_data');
      let students = [];
      if (studentsData) {
        try {
          students = JSON.parse(studentsData);
        } catch (e) {
          console.error('[Auth] Error parsing students_data:', e);
        }
      }

      const inputNIS = String(nis).trim();

      // Try to find by explicit NIS first, then by ID
      let student = students.find(s => {
        const sNis = s.nis ? String(s.nis).trim() : null;
        const sId = String(s.id).trim();
        return sNis === inputNIS || sId === inputNIS;
      });

      // Fallback to demo student
      if (!student && inputNIS === '12345') {
        student = {
          id: 'demo-siswa-001',
          name: 'Siswa Demo',
          nis: '12345',
          class: '4B',
          points: 150,
          streak: 5,
          avatar: 'https://ui-avatars.com/api/?name=Siswa+Demo&background=10b981&color=fff'
        };
      }

      if (!student) {
        return {
          data: { user: null, session: null },
          error: new Error(`NIS "${inputNIS}" tidak ditemukan! Silakan hubungi admin sekolah.`)
        };
      }

      const user = {
        role: 'Siswa',
        ...student,
        nis: student.nis || String(student.id) // Ensure NIS is always present
      };
      const session = {
        user,
        access_token: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        expires_at: Date.now() + (24 * 60 * 60 * 1000)
      };

      saveSession(session);
      notifyAuthChange('SIGNED_IN', session);

      return { data: { user, session }, error: null };
    } catch (e) {
      return { data: { user: null, session: null }, error: e };
    }
  },

  /**
   * Sign up a new user (for Admin to add users)
   * @param {{ email?: string, nis?: string, role: string, userData: object }} data
   * @returns {Promise<{ data: { user }, error: Error | null }>}
   */
  signUp: async ({ email, nis, role, userData }) => {
    try {
      initializeAuthStorage();
      const users = getUsers();

      // Check for existing user
      if (email && users.some(u => u.email?.toLowerCase() === email?.toLowerCase())) {
        return { data: { user: null }, error: new Error('Email sudah terdaftar.') };
      }

      const newUser = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email,
        nis,
        role,
        ...userData,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);

      return { data: { user: newUser }, error: null };
    } catch (e) {
      return { data: { user: null }, error: e };
    }
  },

  /**
   * Sign out current user
   * @returns {Promise<{ error: Error | null }>}
   */
  signOut: async () => {
    try {
      saveSession(null);
      // Also clear legacy 'user' key for backward compatibility
      localStorage.removeItem('user');
      notifyAuthChange('SIGNED_OUT', null);
      return { error: null };
    } catch (e) {
      return { error: e };
    }
  },

  /**
   * Get current session
   * @returns {{ data: { session }, error: Error | null }}
   */
  getSession: () => {
    try {
      const session = getSession();

      // Check legacy 'user' key for backward compatibility
      if (!session) {
        const legacyUser = localStorage.getItem('user');
        if (legacyUser) {
          try {
            const user = JSON.parse(legacyUser);
            const migratedSession = {
              user,
              access_token: `migrated_${Date.now()}`,
              expires_at: Date.now() + (24 * 60 * 60 * 1000)
            };
            saveSession(migratedSession);
            return { data: { session: migratedSession }, error: null };
          } catch (e) {
            // Invalid legacy data, ignore
          }
        }
      }

      // Check if session is expired
      if (session && session.expires_at && Date.now() > session.expires_at) {
        saveSession(null);
        return { data: { session: null }, error: null };
      }

      return { data: { session }, error: null };
    } catch (e) {
      return { data: { session: null }, error: e };
    }
  },

  /**
   * Get current user
   * @returns {{ data: { user }, error: Error | null }}
   */
  getUser: () => {
    const { data, error } = localAuthAdapter.getSession();
    if (error) return { data: { user: null }, error };
    return { data: { user: data.session?.user || null }, error: null };
  },

  /**
   * Subscribe to auth state changes
   * @param {Function} callback - (event: string, session: object) => void
   * @returns {{ data: { subscription: { unsubscribe: Function } } }}
   */
  onAuthStateChange: (callback) => {
    authSubscribers.push(callback);

    // Immediately call with current session
    const { data } = localAuthAdapter.getSession();
    if (data.session) {
      callback('INITIAL_SESSION', data.session);
    }

    return {
      data: {
        subscription: {
          unsubscribe: () => {
            authSubscribers = authSubscribers.filter(cb => cb !== callback);
          }
        }
      }
    };
  },

  /**
   * Update user data
   * @param {{ data: object }} updates
   * @returns {Promise<{ data: { user }, error: Error | null }>}
   */
  updateUser: async ({ data: userData }) => {
    try {
      const { data: sessionData } = localAuthAdapter.getSession();
      if (!sessionData.session) {
        return { data: { user: null }, error: new Error('No active session') };
      }

      const updatedUser = { ...sessionData.session.user, ...userData };
      const updatedSession = { ...sessionData.session, user: updatedUser };

      saveSession(updatedSession);

      // Update in users list too
      const users = getUsers();
      const userIndex = users.findIndex(u => u.id === updatedUser.id);
      if (userIndex >= 0) {
        users[userIndex] = { ...users[userIndex], ...userData };
        saveUsers(users);
      }

      notifyAuthChange('USER_UPDATED', updatedSession);

      return { data: { user: updatedUser }, error: null };
    } catch (e) {
      return { data: { user: null }, error: e };
    }
  }
};

export default localAuthAdapter;
