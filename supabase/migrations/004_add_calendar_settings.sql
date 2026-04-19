CREATE TABLE IF NOT EXISTS calendar_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  event_categories JSONB DEFAULT '[]'::jsonb NOT NULL,
  task_categories JSONB DEFAULT '[]'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE calendar_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own calendar settings"
  ON calendar_settings FOR ALL USING (auth.uid() = user_id);
