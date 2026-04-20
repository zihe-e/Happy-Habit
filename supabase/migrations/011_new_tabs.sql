-- Add tab_settings column to existing app_settings
ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS tab_settings jsonb;

-- Mood logs
CREATE TABLE IF NOT EXISTS mood_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  emoji text NOT NULL,
  note text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);
ALTER TABLE mood_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own mood logs" ON mood_logs FOR ALL USING (auth.uid() = user_id);

-- Media logs (Logs tab)
CREATE TABLE IF NOT EXISTS media_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  image_url text,
  start_date date,
  end_date date,
  rating integer CHECK (rating BETWEEN 1 AND 5),
  memo text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE media_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own media logs" ON media_logs FOR ALL USING (auth.uid() = user_id);
