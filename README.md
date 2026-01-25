チェックリストアプリ - ユーザー認証と複数チェックリスト管理に対応したWebアプリケーション

## 機能

- ユーザー認証（サインアップ/ログイン/ログアウト）
- 複数のチェックリストの作成・編集・削除
- セルの編集、行/列の追加・削除
- チェックモードでのチェック入力
- Undo機能
- 自動保存（Supabaseに保存）

## Supabaseセットアップ

このアプリはSupabaseを使用してデータを保存します。

### 1. Supabaseパッケージのインストール

```bash
npm install @supabase/supabase-js
```

### 2. Supabaseプロジェクトの作成

1. [Supabase](https://app.supabase.com)にアクセスしてアカウントを作成
2. 新しいプロジェクトを作成
3. **APIキーの取得方法**:
   - プロジェクトのダッシュボードで、左側のメニューから **Settings**（歯車アイコン）をクリック
   - **API** を選択
   - 以下の2つの値をコピー：
     - **Project URL**: `NEXT_PUBLIC_SUPABASE_URL`に使用
     - **anon public key**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`に使用
       - 「anon」または「public」と表示されているキーを使用してください
       - 「service_role」キーは使用しないでください（セキュリティ上の理由）

### 3. Supabase認証の設定

1. Supabaseダッシュボードで、左側のメニューから **Authentication** をクリック
2. **Providers** を選択
3. **Email** が有効になっていることを確認
4. 必要に応じて **Confirm email** を無効にする（開発時のみ推奨）

### 4. 環境変数の設定

プロジェクトルートに`.env.local`ファイルを作成し、以下を設定：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. データベーススキーマの作成

SupabaseダッシュボードでSQLを実行してテーブルを作成します：

1. Supabaseダッシュボードで、左側のメニューから **SQL Editor** をクリック
2. **New query** をクリックして新しいクエリを作成
3. **`supabase-schema-v2.sql`** ファイルの内容をすべてコピーして貼り付け
4. **Run** ボタン（または `Cmd/Ctrl + Enter`）をクリックして実行
5. 成功メッセージが表示されれば完了です

**実行される内容：**
- `checklists`テーブルにuser_idカラムを追加
- Row Level Security (RLS) の有効化
- ユーザーごとのアクセス制御ポリシーの設定
- `updated_at`を自動更新するトリガーの作成

これで、チェックリストのデータがSupabaseに保存されるようになります。

## ページ構成

- `/` - トップページ（認証状態に応じてリダイレクト）
- `/auth` - ログイン/サインアップページ
- `/checklists` - チェックリスト一覧ページ
- `/checklists/[id]` - 個別のチェックリスト編集ページ
- `/checklist` - （旧）単一チェックリストページ（認証なし）

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
