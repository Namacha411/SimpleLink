# SimpleLinkプロジェクト構造

このドキュメントでは、SimpleLinkプロジェクトのディレクトリ構造と各ファイルの役割を説明します。

## プロジェクト全体構造

```
supabase-project/
├── frontend/              # Next.jsフロントエンドアプリケーション
├── volumes/              # Supabaseサービスの永続化データとスクリプト
├── dev/                  # 開発環境用のDocker設定
├── utils/                # ユーティリティスクリプト
├── docs/                 # プロジェクトドキュメント
├── docker-compose.yml    # Supabase本番用Docker設定
├── docker-compose.dev.yml # 開発環境用Docker設定（メールサーバーなど）
├── .env                  # Supabase環境変数
├── .env.example          # 環境変数のサンプル
└── CLAUDE.md            # Claude Code用のプロジェクト情報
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

## Supabase構造 (volumes/)

```
volumes/
├── db/                        # PostgreSQLデータベース
│   ├── init/
│   │   └── data.sql          # 初期データとスキーマ（notesテーブルなど）
│   ├── data/                 # データベースファイル（自動生成）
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
└── storage/                # ストレージファイル（自動生成）
```

### データベーススキーマ (volumes/db/init/data.sql)

現在定義されているテーブル：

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

#### ストレージバケット: `note-images`
- ユーザーは自分のフォルダにのみ画像アップロード可能
- すべての画像は公開で閲覧可能

## 環境変数

### ルート `.env` (Supabase用)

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

### 開発専用サービス (docker-compose.dev.yml)

| サービス名 | コンテナ名 | 説明 | ポート |
|-----------|----------|------|-------|
| mail | supabase-mail | Inbucketメールサーバー | 9000 (Web), 2500 (SMTP) |

## 開発フロー

### 1. 新機能追加時

```
1. データベーススキーマ変更 (volumes/db/init/data.sql)
2. スキーマを適用
   docker exec -i supabase-db psql -U postgres -d postgres < volumes/db/init/data.sql
3. フロントエンド実装 (frontend/app/, frontend/components/)
4. テスト
```

### 2. 既存機能修正時

```
1. フロントエンド修正
2. ブラウザで確認（ホットリロード対応）
```

### 3. データベースを完全リセットしたい場合

```bash
docker compose down -v
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d
```

## 今後追加される予定のディレクトリ/ファイル

```
frontend/
├── components/          # 再利用可能なUIコンポーネント
│   ├── NoteEditor.tsx  # Markdownエディタ
│   ├── NoteList.tsx    # ノート一覧
│   └── Timeline.tsx    # タイムライン表示
│
├── hooks/              # カスタムフック
│   └── useNotes.ts    # ノート操作用フック
│
└── types/             # TypeScript型定義
    └── note.ts        # Note型
```

## よく編集するファイル

開発中によく触るファイル：

1. **データベーススキーマ**: `volumes/db/init/data.sql`
2. **ページコンポーネント**: `frontend/app/*/page.tsx`
3. **環境変数**: `frontend/.env.local`, `.env`
4. **スタイル**: `frontend/app/globals.css`

## 参照すべきドキュメント

- `docs/spec.md` - プロジェクトの仕様書
- `docs/getting-started.md` - 環境セットアップガイド
- `CLAUDE.md` - Supabase Docker環境の詳細
- `CHANGELOG.md` - Supabaseサービスの更新履歴
