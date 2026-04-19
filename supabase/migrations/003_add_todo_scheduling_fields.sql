ALTER TABLE todos
  ADD COLUMN priority text CHECK (priority IN ('high', 'medium', 'low')),
  ADD COLUMN repeat   text CHECK (repeat IN ('daily', 'weekly', 'monthly', 'none')),
  ADD COLUMN category text,
  ADD COLUMN cost     numeric(10, 2);
