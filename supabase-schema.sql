-- チェックリストテーブルの作成
CREATE TABLE IF NOT EXISTS checklists (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'ポケモンカード購入チェック',
  headers TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  rows TEXT[][] NOT NULL DEFAULT ARRAY[]::TEXT[][],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS (Row Level Security) の設定
-- すべてのユーザーが読み書きできるようにする（本番環境では適切な認証を設定してください）
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;

-- すべてのユーザーが読み書きできるポリシー
CREATE POLICY "Allow all operations on checklists" ON checklists
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- updated_atを自動更新するトリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_checklists_updated_at
  BEFORE UPDATE ON checklists
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
