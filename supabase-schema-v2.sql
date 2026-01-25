-- ============================================
-- チェックリストテーブルの更新（ユーザー認証対応）
-- ============================================

-- 既存テーブルのポリシーを削除（あれば）
DROP POLICY IF EXISTS "Allow all operations on checklists" ON checklists;

-- 既存テーブルにuser_idカラムを追加（既に存在する場合はスキップ）
ALTER TABLE checklists ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- idカラムをUUIDに変更（新規テーブルの場合）
-- 注意: 既存のテーブルがある場合は、この部分は手動で調整してください

-- 既存データを削除する場合（開発環境のみ推奨）
-- DELETE FROM checklists WHERE user_id IS NULL;

-- ============================================
-- 新規テーブル作成（クリーンインストール用）
-- ============================================
-- 既存テーブルがある場合は、上記のALTER TABLEを使用してください

/*
DROP TABLE IF EXISTS checklists;

CREATE TABLE checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '新しいチェックリスト',
  headers TEXT[] NOT NULL DEFAULT ARRAY['項目']::TEXT[],
  rows TEXT[][] NOT NULL DEFAULT ARRAY[ARRAY['']]::TEXT[][],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
*/

-- ============================================
-- Row Level Security (RLS) の設定
-- ============================================
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;

-- ユーザーは自分のチェックリストのみ閲覧可能
CREATE POLICY "Users can view own checklists" ON checklists
  FOR SELECT
  USING (auth.uid() = user_id);

-- ユーザーは自分のチェックリストのみ作成可能
CREATE POLICY "Users can insert own checklists" ON checklists
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ユーザーは自分のチェックリストのみ更新可能
CREATE POLICY "Users can update own checklists" ON checklists
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ユーザーは自分のチェックリストのみ削除可能
CREATE POLICY "Users can delete own checklists" ON checklists
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- インデックスの作成
-- ============================================
CREATE INDEX IF NOT EXISTS idx_checklists_user_id ON checklists(user_id);

-- ============================================
-- updated_atを自動更新するトリガー（既に存在する場合はスキップ）
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_checklists_updated_at ON checklists;

CREATE TRIGGER update_checklists_updated_at
  BEFORE UPDATE ON checklists
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
