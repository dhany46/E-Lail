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
    CUSTOM_ACTIVITY_CONFIGS: 'custom_activity_configs',
    BROADCAST_MESSAGES: 'broadcast_messages',
    BROADCAST_CONFIG: 'broadcast_config'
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
    [KEYS.CUSTOM_ACTIVITY_CONFIGS]: null,
    [KEYS.BROADCAST_MESSAGES]: null,
    [KEYS.BROADCAST_CONFIG]: null,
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
 * Get setting from Supabase
 * @param {string} key 
 * @returns {Promise<any>}
 */
const getSettingFromDB = async (key) => {
    try {
        const { data, error } = await supabase
            .from('app_settings')
            .select('value')
            .eq('key', key)
            .single();

        if (error) {
            // If table doesn't exist or no data, return null (will use defaults)
            console.log(`[ConfigRepo] No DB setting for ${key}, using default`);
            return null;
        }

        return data?.value || null;
    } catch (err) {
        console.error(`[ConfigRepo] Error fetching ${key}:`, err);
        return null;
    }
};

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
        configCache[KEYS.CUSTOM_ACTIVITY_CONFIGS] = settingsMap.get(KEYS.CUSTOM_ACTIVITY_CONFIGS) || null;
        configCache[KEYS.BROADCAST_MESSAGES] = settingsMap.get(KEYS.BROADCAST_MESSAGES) || null;
        configCache[KEYS.BROADCAST_CONFIG] = settingsMap.get(KEYS.BROADCAST_CONFIG) || null;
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

    // ============ Worship Points Settings ============

    getWorshipSettings: async () => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }
        return configCache[KEYS.WORSHIP_SETTINGS];
    },

    saveWorshipSettings: async (settings) => {
        const success = await saveSettingToDB(KEYS.WORSHIP_SETTINGS, settings);
        if (!success) {
            // Fallback to localStorage if DB fails
            localStorage.setItem(KEYS.WORSHIP_SETTINGS, JSON.stringify(settings));
        }
        return success;
    },

    // ============ Custom Activity Configs ============

    getCustomActivityConfigs: async () => {
        if (!configCache.isInitialized) {
            await initializeConfig();
        }
        return configCache[KEYS.CUSTOM_ACTIVITY_CONFIGS] || {};
    },

    saveCustomActivityConfig: async (activityId, iconId, colorName) => {
        const configs = await ConfigRepository.getCustomActivityConfigs();
        configs[activityId] = { iconId, colorName };
        await saveSettingToDB(KEYS.CUSTOM_ACTIVITY_CONFIGS, configs);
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
            } catch (e) {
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

    getWorshipSettings: () => {
        // First check cache (from database)
        if (configCache[KEYS.WORSHIP_SETTINGS]) {
            // console.log('[ConfigRepoSync] getWorshipSettings: Using cache from DB');
            return configCache[KEYS.WORSHIP_SETTINGS];
        }

        // If cache not initialized, trigger async init (won't block, but will fill for next call)
        if (!configCache.isInitialized) {
            // console.log('[ConfigRepoSync] getWorshipSettings: Cache not initialized, triggering init');
            initializeConfig(); // Fire and forget
        }

        // Fallback to localStorage during migration
        const localSaved = localStorage.getItem(KEYS.WORSHIP_SETTINGS);
        if (localSaved) {
            // console.log('[ConfigRepoSync] getWorshipSettings: Fallback to localStorage');
            return JSON.parse(localSaved);
        }

        // console.log('[ConfigRepoSync] getWorshipSettings: No data found, returning null');
        return null;
    },

    saveWorshipSettings: (settings) => {
        console.log('[ConfigRepoSync] saveWorshipSettings called with:', settings);
        console.log('[ConfigRepoSync] Settings is array:', Array.isArray(settings));
        console.log('[ConfigRepoSync] Settings length:', settings?.length);

        // Save to DB async (fire and forget, but log result)
        saveSettingToDB(KEYS.WORSHIP_SETTINGS, settings)
            .then(success => {
                console.log('[ConfigRepoSync] DB save result:', success ? 'SUCCESS' : 'FAILED');
            })
            .catch(err => {
                console.error('[ConfigRepoSync] DB save error:', err);
            });

        // Also update localStorage as backup
        localStorage.setItem(KEYS.WORSHIP_SETTINGS, JSON.stringify(settings));
        // Update cache immediately
        configCache[KEYS.WORSHIP_SETTINGS] = settings;
        console.log('[ConfigRepoSync] Cache updated');
    },

    getCustomActivityConfigs: () => {
        if (configCache[KEYS.CUSTOM_ACTIVITY_CONFIGS]) {
            return configCache[KEYS.CUSTOM_ACTIVITY_CONFIGS];
        }
        // Fallback to localStorage
        const localSaved = localStorage.getItem(KEYS.CUSTOM_ACTIVITY_CONFIGS);
        return localSaved ? JSON.parse(localSaved) : {};
    },

    saveCustomActivityConfig: (activityId, iconId, colorName) => {
        const configs = ConfigRepositorySync.getCustomActivityConfigs();
        configs[activityId] = { iconId, colorName };
        // Save to DB async
        saveSettingToDB(KEYS.CUSTOM_ACTIVITY_CONFIGS, configs);
        // Also update localStorage
        localStorage.setItem(KEYS.CUSTOM_ACTIVITY_CONFIGS, JSON.stringify(configs));
        // Update cache
        configCache[KEYS.CUSTOM_ACTIVITY_CONFIGS] = configs;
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
            } catch (e) {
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

