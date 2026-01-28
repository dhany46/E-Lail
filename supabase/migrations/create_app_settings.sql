-- ========================================
-- App Settings Table
-- Stores application configuration (worship points, etc.)
-- ========================================

CREATE TABLE IF NOT EXISTS app_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- Create index for fast key lookup
CREATE INDEX IF NOT EXISTS idx_app_settings_key ON app_settings(key);

-- ========================================
-- Row Level Security (RLS)
-- ========================================

-- Enable RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read settings
CREATE POLICY "Anyone can read settings"
ON app_settings FOR SELECT
USING (true);

-- Policy: Only authenticated users can update (admin check in app)
CREATE POLICY "Authenticated users can update settings"
ON app_settings FOR UPDATE
USING (auth.uid() IS NOT NULL);

-- Policy: Only authenticated users can insert
CREATE POLICY "Authenticated users can insert settings"
ON app_settings FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- ========================================
-- Initial Data (Optional - Default Config)
-- ========================================

-- Insert default worship settings if not exists
INSERT INTO app_settings (key, value)
VALUES (
    'worship_points_settings',
    '[]'::jsonb
)
ON CONFLICT (key) DO NOTHING;

INSERT INTO app_settings (key, value)
VALUES (
    'app_config',
    '{"dailyTarget": 8}'::jsonb
)
ON CONFLICT (key) DO NOTHING;
