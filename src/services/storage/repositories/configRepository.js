/**
 * Config Repository
 * 
 * Manages application configuration and worship settings.
 * NOW USES SUPABASE for cross-device sync!
 * Keys: app_config, worship_points_settings, custom_activity_configs
 */

import { supabase } from '../../../lib/supabaseClient.js';

// Storage Keys
const KEYS = {
    APP_CONFIG: 'app_config',
    WORSHIP_SETTINGS: 'worship_points_settings',
    TEACHER_WORSHIP_SETTINGS: 'teacher_worship_points_settings',
    CUSTOM_ACTIVITY_CONFIGS: 'custom_activity_configs',
    TEACHER_CUSTOM_ACTIVITY_CONFIGS: 'teacher_custom_activity_configs',
    BROADCAST_MESSAGES: 'broadcast_messages',
    BROADCAST_CONFIG: 'broadcast_config',
    ACADEMIC_YEAR_CONFIG: 'academic_year_config'
};

// Default Values
const DEFAULT_APP_CONFIG = {
    dailyTarget: 8
};

const DEFAULT_BROADCAST_CONFIG = {
    speed: 30 // Default duration in seconds (Normal)
};

// ============ In-Memory Cache ============
// Cache config to avoid repeated database calls
let configCache = {
    [KEYS.APP_CONFIG]: null,
    [KEYS.WORSHIP_SETTINGS]: null,
    [KEYS.TEACHER_WORSHIP_SETTINGS]: null,
    [KEYS.CUSTOM_ACTIVITY_CONFIGS]: null,
    [KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS]: null,
    [KEYS.BROADCAST_MESSAGES]: null,
    [KEYS.BROADCAST_CONFIG]: null,
    [KEYS.ACADEMIC_YEAR_CONFIG]: null,
    lastFetched: null,
    isInitialized: false
};

const CACHE_DURATION_MS = 15 * 60 * 1000; // 15 minutes cache (config rarely changes)

// Check if cache is still valid
const isCacheValid = () => {
    if (!configCache.lastFetched) return false;
    return (Date.now() - configCache.lastFetched) < CACHE_DURATION_MS;
};

// ============ Supabase Methods ============

/**
 * Save setting to Supabase (upsert)
 * @param {string} key 
 * @param {any} value 
 * @returns {Promise<boolean>}
 */
const saveSettingToDB = async (key, value) => {
    try {
        const { error } = await supabase
            .from('app_settings')
            .upsert(
                {
                    key,
                    value,
                    updated_at: new Date().toISOString()
                },
                { onConflict: 'key' }
            );

        if (error) {
            console.error(`[ConfigRepo] Error saving ${key}:`, error);
            return false;
        }

        // Update cache immediately
        configCache[key] = value;
        configCache.lastFetched = Date.now();

        return true;
    } catch (err) {
        console.error(`[ConfigRepo] Error saving ${key}:`, err);
        return false;
    }
};

// ============ Initialize Config (Call on App Start) ============

/**
 * Initialize config cache from database
 * Call this once when app starts!
 */
export const initializeConfig = async () => {
    if (configCache.isInitialized && isCacheValid()) {
        return; // Already initialized and cache still valid
    }

    try {
        // Single batch query — fetch ALL settings at once (1 query instead of 5)
        const { data, error } = await supabase
            .from('app_settings')
            .select('key, value')
            .in('key', Object.values(KEYS));

        if (error) {
            console.error('[ConfigRepo] Batch fetch failed:', error);
            return;
        }

        // Map results to cache
        const settingsMap = new Map((data || []).map(row => [row.key, row.value]));

        configCache[KEYS.APP_CONFIG] = settingsMap.get(KEYS.APP_CONFIG) || null;
        configCache[KEYS.WORSHIP_SETTINGS] = settingsMap.get(KEYS.WORSHIP_SETTINGS) || null;
        configCache[KEYS.TEACHER_WORSHIP_SETTINGS] = settingsMap.get(KEYS.TEACHER_WORSHIP_SETTINGS) || null;
        configCache[KEYS.CUSTOM_ACTIVITY_CONFIGS] = settingsMap.get(KEYS.CUSTOM_ACTIVITY_CONFIGS) || null;
        configCache[KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS] = settingsMap.get(KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS) || null;
        configCache[KEYS.BROADCAST_MESSAGES] = settingsMap.get(KEYS.BROADCAST_MESSAGES) || null;
        configCache[KEYS.BROADCAST_CONFIG] = settingsMap.get(KEYS.BROADCAST_CONFIG) || null;
        configCache[KEYS.ACADEMIC_YEAR_CONFIG] = settingsMap.get(KEYS.ACADEMIC_YEAR_CONFIG) || null;
        configCache.lastFetched = Date.now();
        configCache.isInitialized = true;
    } catch (err) {
        console.error('[ConfigRepo] Failed to initialize config:', err);
    }
};

/**
 * Force refresh config from database
 */
export const refreshConfig = async () => {
    configCache.isInitialized = false;
    configCache.lastFetched = null;
    await initializeConfig();
};

// ============ Async Repository (Preferred) ============

export const ConfigRepository = {
    // ============ App Config ============

    getAppConfig: async () => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }
        const saved = configCache[KEYS.APP_CONFIG];
        return saved ? { ...DEFAULT_APP_CONFIG, ...saved } : DEFAULT_APP_CONFIG;
    },

    saveAppConfig: async (config) => {
        const success = await saveSettingToDB(KEYS.APP_CONFIG, config);
        if (!success) {
            // Fallback to localStorage if DB fails
            localStorage.setItem(KEYS.APP_CONFIG, JSON.stringify(config));
        }
    },

    getAcademicYearConfig: async () => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }
        return configCache[KEYS.ACADEMIC_YEAR_CONFIG];
    },

    // ============ Worship Points Settings ============

    getWorshipSettings: async (audience = 'student') => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }
        const key = audience === 'teacher' ? KEYS.TEACHER_WORSHIP_SETTINGS : KEYS.WORSHIP_SETTINGS;
        return configCache[key];
    },

    saveWorshipSettings: async (settings, audience = 'student') => {
        const key = audience === 'teacher' ? KEYS.TEACHER_WORSHIP_SETTINGS : KEYS.WORSHIP_SETTINGS;
        const success = await saveSettingToDB(key, structuredClone(settings));
        if (!success) {
            localStorage.setItem(key, JSON.stringify(settings));
        }
        return success;
    },

    initializeTeacherWorshipSettings: async () => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }

        const existing = configCache[KEYS.TEACHER_WORSHIP_SETTINGS];
        if (existing) return structuredClone(existing);

        const studentSettings = configCache[KEYS.WORSHIP_SETTINGS] || [];
        const initialSettings = structuredClone(studentSettings);
        const success = await saveSettingToDB(KEYS.TEACHER_WORSHIP_SETTINGS, initialSettings);
        if (!success) {
            throw new Error('Gagal membuat konfigurasi ibadah guru');
        }

        if (!configCache[KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS]) {
            const initialActivityConfigs = structuredClone(configCache[KEYS.CUSTOM_ACTIVITY_CONFIGS] || {});
            await saveSettingToDB(KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS, initialActivityConfigs);
        }
        return structuredClone(initialSettings);
    },

    // ============ Custom Activity Configs ============

    getCustomActivityConfigs: async (audience = 'student') => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }
        const key = audience === 'teacher' ? KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS : KEYS.CUSTOM_ACTIVITY_CONFIGS;
        return configCache[key] || {};
    },

    saveCustomActivityConfig: async (activityId, iconId, colorName, audience = 'student') => {
        const key = audience === 'teacher' ? KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS : KEYS.CUSTOM_ACTIVITY_CONFIGS;
        const configs = { ...await ConfigRepository.getCustomActivityConfigs(audience) };
        configs[activityId] = { iconId, colorName };
        await saveSettingToDB(key, configs);
    },

    getAllCustomActivityConfigs: async () => {
        return await ConfigRepository.getCustomActivityConfigs();
    },

    // ============ Broadcast Messages ============

    getBroadcastMessages: async () => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }
        return configCache[KEYS.BROADCAST_MESSAGES] || [];
    },

    saveBroadcastMessages: async (messages) => {
        const success = await saveSettingToDB(KEYS.BROADCAST_MESSAGES, messages);
        if (!success) {
            localStorage.setItem(KEYS.BROADCAST_MESSAGES, JSON.stringify(messages));
        }
        return success;
    },

    // ============ Broadcast Config ============

    getBroadcastConfig: async () => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }
        const saved = configCache[KEYS.BROADCAST_CONFIG];
        return saved ? { ...DEFAULT_BROADCAST_CONFIG, ...saved } : DEFAULT_BROADCAST_CONFIG;
    },

    saveBroadcastConfig: async (config) => {
        const success = await saveSettingToDB(KEYS.BROADCAST_CONFIG, config);
        if (!success) {
            localStorage.setItem(KEYS.BROADCAST_CONFIG, JSON.stringify(config));
        }
        return success;
    }
};

// ============ Sync Wrappers (Uses Cache) ============
// These use the in-memory cache for synchronous access
// IMPORTANT: initializeConfig() MUST be called before using these!

export const ConfigRepositorySync = {
    getAppConfig: () => {
        const saved = configCache[KEYS.APP_CONFIG];
        if (saved) {
            return { ...DEFAULT_APP_CONFIG, ...saved };
        }
        // Fallback to localStorage during migration
        const localSaved = localStorage.getItem(KEYS.APP_CONFIG);
        if (localSaved) {
            try {
                return { ...DEFAULT_APP_CONFIG, ...JSON.parse(localSaved) };
            } catch {
                return DEFAULT_APP_CONFIG;
            }
        }
        return DEFAULT_APP_CONFIG;
    },

    saveAppConfig: (config) => {
        // Save to DB async (fire and forget)
        saveSettingToDB(KEYS.APP_CONFIG, config);
        // Also update localStorage as backup
        localStorage.setItem(KEYS.APP_CONFIG, JSON.stringify(config));
    },

    getAcademicYearConfig: () => configCache[KEYS.ACADEMIC_YEAR_CONFIG],

    getWorshipSettings: (audience = 'student') => {
        const key = audience === 'teacher' ? KEYS.TEACHER_WORSHIP_SETTINGS : KEYS.WORSHIP_SETTINGS;
        // First check cache (from database)
        if (configCache[key]) {
            // console.log('[ConfigRepoSync] getWorshipSettings: Using cache from DB');
            return configCache[key];
        }

        // If cache not initialized, trigger async init (won't block, but will fill for next call)
        if (!configCache.isInitialized) {
            // console.log('[ConfigRepoSync] getWorshipSettings: Cache not initialized, triggering init');
            initializeConfig(); // Fire and forget
        }

        // Fallback to localStorage during migration
        const localSaved = localStorage.getItem(key);
        if (localSaved) {
            // console.log('[ConfigRepoSync] getWorshipSettings: Fallback to localStorage');
            return JSON.parse(localSaved);
        }

        // console.log('[ConfigRepoSync] getWorshipSettings: No data found, returning null');
        if (audience === 'teacher') {
            return ConfigRepositorySync.getWorshipSettings('student');
        }

        return null;
    },

    saveWorshipSettings: (settings, audience = 'student') => {
        const key = audience === 'teacher' ? KEYS.TEACHER_WORSHIP_SETTINGS : KEYS.WORSHIP_SETTINGS;
        console.log('[ConfigRepoSync] saveWorshipSettings called with:', settings);
        console.log('[ConfigRepoSync] Settings is array:', Array.isArray(settings));
        console.log('[ConfigRepoSync] Settings length:', settings?.length);

        // Save to DB async (fire and forget, but log result)
        saveSettingToDB(key, settings)
            .then(success => {
                console.log('[ConfigRepoSync] DB save result:', success ? 'SUCCESS' : 'FAILED');
            })
            .catch(err => {
                console.error('[ConfigRepoSync] DB save error:', err);
            });

        // Also update localStorage as backup
        localStorage.setItem(key, JSON.stringify(settings));
        // Update cache immediately
        configCache[key] = settings;
        console.log('[ConfigRepoSync] Cache updated');
    },

    getCustomActivityConfigs: (audience = 'student') => {
        const key = audience === 'teacher' ? KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS : KEYS.CUSTOM_ACTIVITY_CONFIGS;
        if (configCache[key]) {
            return configCache[key];
        }
        // Fallback to localStorage
        const localSaved = localStorage.getItem(key);
        if (localSaved) return JSON.parse(localSaved);
        return audience === 'teacher' ? ConfigRepositorySync.getCustomActivityConfigs('student') : {};
    },

    saveCustomActivityConfig: (activityId, iconId, colorName, audience = 'student') => {
        const key = audience === 'teacher' ? KEYS.TEACHER_CUSTOM_ACTIVITY_CONFIGS : KEYS.CUSTOM_ACTIVITY_CONFIGS;
        const configs = { ...ConfigRepositorySync.getCustomActivityConfigs(audience) };
        configs[activityId] = { iconId, colorName };
        // Save to DB async
        saveSettingToDB(key, configs);
        // Also update localStorage
        localStorage.setItem(key, JSON.stringify(configs));
        // Update cache
        configCache[key] = configs;
    },

    // ============ Broadcast Messages ============

    getBroadcastMessages: () => {
        if (configCache[KEYS.BROADCAST_MESSAGES]) {
            return configCache[KEYS.BROADCAST_MESSAGES];
        }
        const localSaved = localStorage.getItem(KEYS.BROADCAST_MESSAGES);
        return localSaved ? JSON.parse(localSaved) : [];
    },

    saveBroadcastMessages: (messages) => {
        // Save to DB async (so students can access from any device)
        saveSettingToDB(KEYS.BROADCAST_MESSAGES, messages);
        // Also save locally
        localStorage.setItem(KEYS.BROADCAST_MESSAGES, JSON.stringify(messages));
        configCache[KEYS.BROADCAST_MESSAGES] = messages;
    },

    // ============ Broadcast Config ============

    getBroadcastConfig: () => {
        const saved = configCache[KEYS.BROADCAST_CONFIG];
        if (saved) {
            return { ...DEFAULT_BROADCAST_CONFIG, ...saved };
        }
        const localSaved = localStorage.getItem(KEYS.BROADCAST_CONFIG);
        if (localSaved) {
            try {
                return { ...DEFAULT_BROADCAST_CONFIG, ...JSON.parse(localSaved) };
            } catch {
                return DEFAULT_BROADCAST_CONFIG;
            }
        }
        return DEFAULT_BROADCAST_CONFIG;
    },

    saveBroadcastConfig: (config) => {
        saveSettingToDB(KEYS.BROADCAST_CONFIG, config);
        localStorage.setItem(KEYS.BROADCAST_CONFIG, JSON.stringify(config));
        configCache[KEYS.BROADCAST_CONFIG] = config;
    }
};
