# SimpleLink - 開発環境セットアップガイド

このドキュメントでは、SimpleLinkプロジェクトの開発環境のセットアップと基本的な使い方を説明します。

## 目次

1. [必要な環境](#必要な環境)
2. [Dockerの基本](#dockerの基本)
3. [Supabaseの起動と停止](#supabaseの起動と停止)
4. [フロントエンドの起動](#フロントエンドの起動)
5. [よく使うコマンド](#よく使うコマンド)
6. [ユーティリティスクリプト](#ユーティリティスクリプト)
7. [トラブルシューティング](#トラブルシューティング)

## 必要な環境

- Docker Desktop (Windows/Mac/Linux)
- Node.js (v18以上推奨)
- npm または yarn

## Dockerの基本

### Dockerとは？

Dockerは、アプリケーションをコンテナという単位で実行する仮想化技術です。
Supabaseは複数のサービス（データベース、認証、ストレージなど）で構成されており、Dockerを使うことで簡単にローカル環境で動かせます。

### 基本用語

- **イメージ**: アプリケーションの設計図
- **コンテナ**: イメージから作成された実行中のアプリケーション
- **docker-compose**: 複数のコンテナを一括管理するツール
- **サービス**: docker-composeで管理される各コンテナ（db、auth、storageなど）

## Supabaseの起動と停止

Docker Compose ファイルはすべて `docker/` ディレクトリにあります。コマンドはそこから実行します。

### 初回セットアップ

```bash
# docker/.envファイルがすでに存在することを確認
# （存在しない場合は docker/.env.example をコピー）
ls docker/.env

# Supabaseを開発モードで起動
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d
```

`-d` オプションは「デタッチドモード」で、バックグラウンドで起動します。

### 起動状態の確認

```bash
cd docker && docker compose ps
```

すべてのサービスが `healthy` または `Up` の状態になっていればOKです。

### ログの確認

```bash
# すべてのサービスのログを表示
cd docker && docker compose logs

# 特定のサービスのログを表示（例：データベース）
cd docker && docker compose logs supabase-db

# リアルタイムでログを追跡
cd docker && docker compose logs -f
```

### Supabaseの停止

```bash
# すべてのサービスを停止（データは保持される）
cd docker && docker compose down
```

### 完全リセット（データも削除）

```bash
# すべてのコンテナ、ボリューム（データ）を削除
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans

# または、用意されているスクリプトを使用
cd docker && ./reset.sh

# 確認なしで実行
cd docker && ./reset.sh -y
```

### データベーススキーマの再適用

データベースをリセットした後は、スキーマを再度適用する必要があります：

```bash
# データベースが起動していることを確認
cd docker && docker compose ps | grep supabase-db

# スキーマを適用
docker exec -i supabase-db psql -U postgres -d postgres < docker/volumes/db/init/data.sql
```

## フロントエンドの起動

### 開発サーバーの起動

```bash
cd frontend
npm run dev
```

ブラウザで http://localhost:3000 にアクセスします。

### 環境変数の確認

`frontend/.env.local` ファイルが存在し、以下の内容が設定されていることを確認：

```env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## アクセスURL

起動後、以下のURLでアクセスできます：

| サービス | URL | 説明 |
|---------|-----|------|
| フロントエンド | http://localhost:3000 | Next.jsアプリケーション |
| Supabase Studio | http://localhost:8000 | データベース管理画面（Basic認証必要） |
| Supabase API | http://localhost:8000 | REST API/認証エンドポイント |
| メールサーバー | http://localhost:9000 | 開発用メール受信箱（Inbucket） |

## よく使うコマンド

### Docker関連

```bash
# 起動中のコンテナ一覧
cd docker && docker compose ps

# コンテナに入る（例：データベース）
docker exec -it supabase-db bash

# データベースに直接接続
docker exec -it supabase-db psql -U postgres -d postgres

# サービスの再起動
cd docker && docker compose restart supabase-db

# イメージの更新
cd docker && docker compose pull
cd docker && docker compose down && docker compose up -d

# 使っていないイメージやボリュームの削除（ディスク容量節約）
docker system prune -a
```

### データベース操作

```bash
# テーブル一覧を表示
docker exec supabase-db psql -U postgres -d postgres -c "\dt"

# notesテーブルの構造を表示
docker exec supabase-db psql -U postgres -d postgres -c "\d notes"

# SQLファイルを実行
docker exec -i supabase-db psql -U postgres -d postgres < your-file.sql

# データを確認
docker exec supabase-db psql -U postgres -d postgres -c "SELECT * FROM notes LIMIT 10;"
```

### フロントエンド関連

```bash
# 開発サーバー起動
cd frontend && npm run dev

# ビルド（本番用）
cd frontend && npm run build

# 本番モードで起動
cd frontend && npm run start

# 依存パッケージの追加
cd frontend && npm install パッケージ名

# 型チェック
cd frontend && npx tsc --noEmit

# Lintチェック
cd frontend && npm run lint
```

## トラブルシューティング

### ポートがすでに使われている

**症状**: `port is already allocated` エラー

**解決方法**:
```bash
# 使用中のポートを確認（Windows）
netstat -ano | findstr :8000

# プロセスを停止するか、docker/docker-compose.ymlでポートを変更
```

### コンテナが起動しない

**症状**: コンテナが `Exited` 状態になる

**解決方法**:
```bash
# ログを確認
cd docker && docker compose logs サービス名

# 完全リセットを試す
cd docker && docker compose down -v
cd docker && docker compose up -d
```

### データベース接続エラー

**症状**: フロントエンドからSupabaseに接続できない

**解決方法**:
```bash
# Supabaseが起動しているか確認
cd docker && docker compose ps

# 環境変数を確認
cat frontend/.env.local

# ブラウザで http://localhost:8000 にアクセスして応答を確認
```

### メール確認が必要な場合

開発環境では、メール確認をスキップできます：

1. http://localhost:9000 にアクセス（Inbucket）
2. 送信されたメールを確認
3. または、Supabase Studioで直接ユーザーを有効化

### Next.jsのキャッシュ問題

**症状**: 変更が反映されない

**解決方法**:
```bash
cd frontend
rm -rf .next
npm run dev
```

### Docker Desktopが遅い（Windows）

**解決方法**:
- WSL 2を使用していることを確認
- Docker Desktopの設定でメモリ・CPU割り当てを調整
- 不要なコンテナやイメージを削除: `docker system prune -a`

## 開発ワークフロー

### 通常の開発開始時

```bash
# 1. Supabaseを起動
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d

# 2. 起動確認
cd docker && docker compose ps

# 3. フロントエンドを起動
cd frontend
npm run dev
```

### 開発終了時

```bash
# フロントエンド: Ctrl+C で停止

# Supabaseを停止（データは保持）
cd docker && docker compose down

# または、起動したままにしておいてもOK
```

### データベーススキーマを変更した場合

```bash
# 1. supabase/migrations/ に新しいマイグレーションファイルを作成
supabase migration new <description>

# 2. SQLを編集してローカルに適用
supabase db reset

# 3. Docker Compose用のinit SQLを再生成
./docker/scripts/generate-init-sql.sh

# 4. Docker Composeデータベースを再作成
cd docker && docker compose down -v
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d
```

## ユーティリティスクリプト

`scripts/` ディレクトリには Node.js 製のスクリプトが用意されています。bash・PowerShell どちらからでも同じコマンドで実行できます。

### 環境の切り替え（switch-env.js）

フロントエンドの接続先をローカル Supabase CLI と本番 Supabase Cloud の間で切り替えます。

```bash
# ローカル Supabase CLI に切り替え（supabase start が必要）
node scripts/switch-env.js local

# 本番 Supabase Cloud に切り替え（frontend/.env.cloud が必要）
node scripts/switch-env.js cloud
```

切り替えると `frontend/.env.local` が書き換えられます。開発時は `local`、本番確認時は `cloud` を使います。

### 本番デプロイ（deploy.js）

データベースマイグレーションの適用と Edge Functions のデプロイをまとめて行います。

```bash
node scripts/deploy.js
```

実行前に以下が必要です：

```bash
# Supabase プロジェクトとリンク済みであること
supabase link --project-ref <project-ref>

# 環境変数（CI では Secrets で管理）
# SUPABASE_ACCESS_TOKEN
# SUPABASE_DB_PASSWORD
```

> **CI/CD**: `main` ブランチへの push 時に GitHub Actions が自動で `node scripts/deploy.js` を実行します（`.github/workflows/deploy.yml`）。手動実行は通常不要です。

## 次のステップ

- [Supabase Studio](http://localhost:8000) でデータベースを確認（Basic認証: supabase / パスワードは docker/.env で設定）
- [spec.md](./spec.md) でプロジェクトの仕様を確認
- ノートCRUD機能の実装を進める

## 参考リンク

- [Supabase公式ドキュメント](https://supabase.com/docs)
- [Docker公式ドキュメント](https://docs.docker.com/)
- [Next.js公式ドキュメント](https://nextjs.org/docs)
