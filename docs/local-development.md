# ローカル開発環境ガイド

## 環境の全体像

このプロジェクトには3つの環境がある。

```
┌─────────────────────────────────────────────────────────┐
│  ローカル環境（supabase start）                          │
│  PostgreSQL + Auth + Storage が全部ローカルで動く        │
│  本番DBへの影響: ゼロ                                    │
└─────────────────────────────────────────────────────────┘
          ↕ supabase db push / db pull でスキーマを同期
┌─────────────────────────────────────────────────────────┐
│  本番環境（Supabase Cloud + Vercel）                     │
│  実ユーザーが使う環境                                    │
└─────────────────────────────────────────────────────────┘
```

| | ローカル | 本番 |
|---|---|---|
| Supabase URL | `http://127.0.0.1:54321` | `https://eobfagbqscdzqpbxmfty.supabase.co` |
| Studio | `http://127.0.0.1:54323` | Supabase Dashboard |
| メール確認 | Inbucket `http://127.0.0.1:54324` | 実メール送信 |
| DBの変更 | `supabase db reset` で即反映 | `supabase db push` で適用 |
| データ | 開発用の仮データのみ | 実ユーザーのデータ |

---

## ローカル環境のセットアップ

### 前提条件

- [Supabase CLI](https://supabase.com/docs/guides/cli/getting-started) がインストール済み
- Docker Desktop が起動済み

### 初回セットアップ

```bash
# 1. ローカルスタック起動（初回はDockerイメージのDLがあるため数分かかる）
supabase start
```

起動後に以下が表示される（値は起動のたびに同じ）:

```
API URL: http://127.0.0.1:54321
DB URL:  postgresql://postgres:postgres@127.0.0.1:54322/postgres
Studio:  http://127.0.0.1:54323
Inbucket:http://127.0.0.1:54324
Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```bash
# 2. マイグレーションを適用してDBスキーマを構築
supabase db reset

# 3. フロントエンドの環境変数をローカル用に設定
cd frontend
cp ../.env.local.example .env.local
# .env.local を編集（次のセクション参照）

# 4. フロントエンド起動
npm install
npm run dev
# → http://localhost:3000
```

### frontend/.env.local の設定

**ローカル環境用:**

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**本番環境用（確認作業時のみ）:**

```env
NEXT_PUBLIC_SUPABASE_URL=https://eobfagbqscdzqpbxmfty.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

本番のAnon Keyは Supabase Dashboard → Settings → API → `anon public` から取得。

> **注意:** `.env.local` は `.gitignore` に含まれており、コミットされない。
> 本番の値をローカルで使うのは動作確認の一時的な用途に限定すること。

---

## 日常の開発フロー

### 開発開始時

```bash
supabase start    # ローカルスタック起動（2回目以降は速い）
cd frontend && npm run dev
```

### スキーマを変更したいとき

```bash
# 1. 新しいマイグレーションファイルを作成
supabase migration new <変更内容の名前>
# → supabase/migrations/<timestamp>_<名前>.sql が作られる

# 2. SQLを書く（エディタで編集）

# 3. ローカルに適用して動作確認
supabase db reset

# 4. 問題なければ本番に適用
supabase db push

# 5. Docker Compose用のinit SQLを再生成
./scripts/generate-init-sql.sh
```

### 開発終了時

```bash
supabase stop              # データを保持して停止
supabase stop --no-backup  # データも消して停止（次回 db reset で再構築）
```

### 本番の状態を手元で確認したいとき

`frontend/.env.local` を本番の値に書き換えて `npm run dev` を実行。
確認後は必ずローカルの値に戻す。

---

## Docker Compose との比較

以前は `docker compose up` でセルフホスト Supabase を起動していた。
`supabase start` はその後継にあたり、以下の点が異なる:

| | `docker compose up`（旧） | `supabase start`（現在） |
|---|---|---|
| 設定ファイル | `.env` + `docker-compose.yml` | `supabase/config.toml` |
| スキーマ管理 | `volumes/db/init/data.sql` を手動更新 | `supabase/migrations/` が単一ソース |
| Studio URL | `http://localhost:3000` | `http://127.0.0.1:54323` |
| API URL | `http://localhost:8000` | `http://127.0.0.1:54321` |
| DB reset | コンテナ削除 + 再起動 | `supabase db reset` |
| 本番デプロイ | 手動でSQLをコピペ | `supabase db push` |

Docker Compose 環境は引き続き `volumes/db/init/data.sql` を使って動作する
（`./scripts/generate-init-sql.sh` でマイグレーションから自動生成）。

---

## トラブルシューティング

### `supabase start` が失敗する

Docker Desktop が起動していることを確認:

```bash
docker info  # エラーが出なければOK
supabase start
```

### ローカルでサインアップしたのにログインできない

ローカル環境ではメール確認が必要な場合がある。
Inbucket（`http://127.0.0.1:54324`）で確認メールを受信してリンクをクリック。

または `supabase/config.toml` でメール確認を無効化:

```toml
[auth.email]
enable_confirmations = false
```

変更後に `supabase stop && supabase start` で再起動。

### ローカルのDBをまっさらにしたい

```bash
supabase db reset  # 全マイグレーションを再適用してDBを再構築
```

### 本番とローカルでスキーマの差分を確認したい

```bash
supabase db diff --linked  # ローカルと本番の差分を表示
```
