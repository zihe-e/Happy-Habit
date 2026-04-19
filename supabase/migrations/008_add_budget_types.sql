-- Allow new transaction types: deposit, debt, stock
ALTER TABLE budget_transactions
  DROP CONSTRAINT IF EXISTS budget_transactions_type_check;

ALTER TABLE budget_transactions
  ADD CONSTRAINT budget_transactions_type_check
  CHECK (type IN ('income', 'expense', 'deposit', 'debt', 'stock'));

-- Add category columns for new types
ALTER TABLE budget_settings
  ADD COLUMN IF NOT EXISTS deposit_categories JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS debt_categories JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS stock_categories JSONB NOT NULL DEFAULT '[]';
