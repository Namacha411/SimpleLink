# SimpleLinkプロジェクト構造

このドキュメントでは、SimpleLinkプロジェクトのディレクトリ構造と各ファイルの役割を説明します。

## プロジェクト全体構造

```
supabase-project/
├── .github/              # CI/CDワークフロー、Issue/PRテンプレート
├── docker/               # Supabase Docker Composeテンプレート
│   ├── docker-compose.yml         # メインサービス定義
│   ├── docker-compose.s3.yml      # S3ストレージオーバーレイ
│   ├── dev/
│   │   └── docker-compose.dev.yml # 開発環境用オーバーライド
│   ├── volumes/          # サービスの設定・データ
│   │   ├── api/          # Kong設定
│   │   ├── db/           # PostgreSQL初期化スクリプト
│   │   ├── functions/    # Edge Functions (self-hosted copy)
│   │   ├── logs/         # Vector設定
│   │   ├── pooler/       # Supavisor設定
│   │   └── storage/      # ストレージファイル（自動生成）
│   ├── scripts/          # Docker/インフラ用スクリプト
│   │   ├── generate-keys.sh       # JWT秘密鍵等の生成
│   │   ├── db-passwd.sh           # DBパスワード更新
│   │   ├── generate-init-sql.sh   # マイグレーション結合
│   │   ├── generate-init-sql.ps1  # 同上（PowerShell版）
│   │   └── reset-local.sh         # supabase db reset
│   ├── .env.example      # 環境変数サンプル
│   ├── .env              # 環境変数（Git無視）
│   ├── reset.sh          # Docker環境フルリセット
│   ├── CHANGELOG.md      # サービス更新履歴（upstream）
│   └── versions.md       # Dockerイメージバージョン履歴
├── docs/                 # プロジェクトドキュメント
├── frontend/             # Next.jsフロントエンドアプリケーション
├── scripts/              # アプリレベルスクリプト
│   ├── deploy.js          # 本番デプロイ
│   └── switch-env.js      # 環境切り替え
├── supabase/             # Supabase CLI設定
│   ├── migrations/        # スキーママイグレーション（唯一のソース）
│   └── functions/         # Edge Functions（Cloud用）
├── .env.local.example    # フロントエンド用環境変数サンプル
├── .env.production.example # 本番環境変数サンプル
├── CLAUDE.md             # Claude Code用プロジェクト情報
└── README.md             # プロジェクト概要
```

## フロントエンド構造 (frontend/)

```
frontend/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # ルートレイアウト（AuthProvider設定）
│   ├── page.tsx             # ホームページ（認証必須）
│   ├── login/
│   │   └── page.tsx        # ログインページ
│   ├── signup/
│   │   └── page.tsx        # サインアップページ
│   └── globals.css         # グローバルスタイル
│
├── contexts/               # Reactコンテキスト
│   └── AuthContext.tsx    # 認証状態管理
│
├── lib/                   # ユーティリティ・ヘルパー
│   └── supabase.ts       # Supabaseクライアント初期化
│
├── public/               # 静的ファイル
├── .env.local           # フロントエンド環境変数（Git無視）
├── package.json         # 依存パッケージ
├── tsconfig.json        # TypeScript設定
├── tailwind.config.ts   # Tailwind CSS設定
└── next.config.ts       # Next.js設定
```

### 主要ファイルの説明

#### `app/layout.tsx`
- アプリケーション全体のレイアウト
- AuthProviderでラップして認証状態を管理
- メタデータ（タイトル、説明）の設定

#### `app/page.tsx`
- ホームページ
- 認証されていないユーザーは `/login` にリダイレクト
- 認証済みユーザーにはナビゲーションとメインコンテンツを表示

#### `contexts/AuthContext.tsx`
- 認証状態（user, loading）の管理
- 認証関数（signIn, signUp, signOut）の提供
- Supabase Auth APIとの連携

#### `lib/supabase.ts`
- Supabaseクライアントの作成関数
- 環境変数からURLとAPIキーを読み込み

## Supabase Docker構造 (docker/volumes/)

```
docker/volumes/
├── db/                        # PostgreSQLデータベース
│   ├── init/
│   │   └── data.sql          # 初期データとスキーマ（マイグレーションから生成）
│   ├── data/                 # データベースファイル（自動生成、Git無視）
│   ├── roles.sql            # ロール定義
│   ├── jwt.sql              # JWT設定
│   └── webhooks.sql         # Webhook設定
│
├── functions/                # Edge Functions（Deno）
│   └── main/
│       └── index.ts         # 関数ルーター
│
├── api/
│   └── kong.yml            # Kong API Gateway設定
│
├── logs/
│   └── vector.yml          # ログ収集設定
│
└── storage/                # ストレージファイル（自動生成、Git無視）
```

### データベーススキーマ (docker/volumes/db/init/data.sql)

このファイルは `supabase/migrations/` から自動生成されます（`./docker/scripts/generate-init-sql.sh`）。直接編集せず、マイグレーションファイルを編集してください。

#### `notes` テーブル
| カラム | 型 | 説明 |
|--------|-----|------|
| id | UUID | 主キー |
| user_id | UUID | ユーザーID（auth.usersへの外部キー） |
| content | TEXT | ノートのMarkdownコンテンツ |
| reply_to_id | UUID | 返信先ノートID（NULL可） |
| repost_of_id | UUID | リポスト元ノートID（NULL可） |
| deleted_at | TIMESTAMPTZ | 削除日時（論理削除） |
| created_at | TIMESTAMPTZ | 作成日時 |
| updated_at | TIMESTAMPTZ | 更新日時（自動更新） |
| title_extracted | TEXT | タイトル抽出（自動生成カラム） |

**インデックス**:
- ユーザー・作成日時の複合インデックス
- 全文検索用GINインデックス
- 曖昧検索用トライグラムインデックス

**Row Level Security (RLS)**:
- ユーザーは自分のノートのみ閲覧・編集可能
- 削除されたノートは表示されない

#### ストレージバケット: `note-attachments`
- ユーザーは自分のフォルダにのみファイルアップロード可能

## 環境変数

### `docker/.env` (Supabase Docker用)

```env
# 重要な環境変数（例）
POSTGRES_PASSWORD=your-super-secret-and-long-postgres-password
JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters-long
ANON_KEY=eyJhbGc...  # 匿名アクセス用JWTキー
SERVICE_ROLE_KEY=eyJhbGc...  # サービスロール用JWTキー
API_EXTERNAL_URL=http://localhost:8000
```

### `frontend/.env.local` (Next.js用)

```env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

## Docker Composeサービス

### 主要サービス

| サービス名 | コンテナ名 | 説明 | ポート |
|-----------|----------|------|-------|
| db | supabase-db | PostgreSQL 15 | 5432 |
| studio | supabase-studio | 管理画面 | Kong経由(8000) |
| kong | supabase-kong | APIゲートウェイ | 8000, 8443 |
| auth | supabase-auth | GoTrue認証 | - |
| rest | supabase-rest | PostgREST API | - |
| realtime | realtime-dev.supabase-realtime | リアルタイム機能 | - |
| storage | supabase-storage | ファイルストレージ | - |
| functions | supabase-edge-functions | Edge Functions | - |
| meta | supabase-meta | DB管理API | 5555 |
| analytics | supabase-analytics | Logflare分析 | 4000 |

### 開発専用サービス (docker/dev/docker-compose.dev.yml)

| サービス名 | コンテナ名 | 説明 | ポート |
|-----------|----------|------|-------|
| mail | supabase-mail | Inbucketメールサーバー | 9000 (Web), 2500 (SMTP) |

## 開発フロー

### 1. 新機能追加時（スキーマ変更を伴う）

```
1. マイグレーションファイルを作成
   supabase migration new <description>

2. SQLを記述してローカルで適用
   supabase db reset

3. Docker Compose用のinit SQLを再生成
   ./docker/scripts/generate-init-sql.sh

4. フロントエンド実装 (frontend/app/, frontend/components/)

5. テスト
```

### 2. データベースを完全リセットしたい場合

```bash
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d
```

## よく編集するファイル

開発中によく触るファイル：

1. **マイグレーション**: `supabase/migrations/*.sql`
2. **ページコンポーネント**: `frontend/app/*/page.tsx`
3. **環境変数**: `frontend/.env.local`, `docker/.env`
4. **スタイル**: `frontend/app/globals.css`

## 参照すべきドキュメント

- `docs/spec.md` - プロジェクトの仕様書
- `docs/getting-started.md` - 環境セットアップガイド
- `CLAUDE.md` - Supabase Docker環境の詳細
- `docker/CHANGELOG.md` - Supabaseサービスの更新履歴
