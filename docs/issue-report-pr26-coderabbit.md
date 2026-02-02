# PR #26 CodeRabbit レビュー対応 - 障害レポート

**作成日**: 2026-01-25
**ブランチ**: `feature/issue-3-advanced-search`
**関連PR**: #26

---

## 1. 目的

PR #26 に対するCodeRabbitのレビューコメントに対応するため、以下の修正を実施しようとした：

### 修正対象

| # | ファイル | 修正内容 |
|---|---------|---------|
| 1 | `frontend/components/search/SearchFilters.tsx` | switch caseのブロックスコープ追加 |
| 2 | `frontend/hooks/useAdvancedSearch.ts` | 日付形式統一、認証チェック追加、console.log削除、p_user_idパラメータ削除 |
| 3 | `volumes/db/init/advanced_search.sql` | p_user_idパラメータ廃止、auth.uid()使用、コメント修正 |
| 4 | `volumes/db/init/data.sql` | note-imagesバケットにpublicフラグ追加 |

### セキュリティ改善の目的

- SQL関数 `search_notes_advanced` が外部から `p_user_id` を受け取る設計は、他ユーザーのノートにアクセス可能なセキュリティホールだった
- `auth.uid()` を関数内で直接使用することで、この脆弱性を修正

---

## 2. 実施した操作・変更

### 2.1 ファイル変更

#### 2.1.1 `volumes/db/init/data.sql` (94-96行目)

**変更前:**
```sql
INSERT INTO storage.buckets (id, name)
VALUES ('note-images', 'note-images')
ON CONFLICT (id) DO NOTHING;
```

**変更後:**
```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-images', 'note-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;
```

#### 2.1.2 `volumes/api/kong.yml` - CORS設定追加

CORSエラー解決のため、Kong APIゲートウェイのCORSプラグインに明示的な設定を追加。

**対象サービス:**
- `auth-v1-open` (verify)
- `auth-v1-open-callback`
- `auth-v1-open-authorize`
- `auth-v1` (Secure Auth routes)
- `rest-v1` (REST API)
- `storage-v1` (Storage)

**追加した設定例:**
```yaml
plugins:
  - name: cors
    config:
      origins:
        - http://localhost:3000
      methods:
        - GET
        - POST
        - PUT
        - PATCH
        - DELETE
        - OPTIONS
      headers:
        - Accept
        - Authorization
        - Content-Type
        - apikey
        - x-client-info
      exposed_headers:
        - Content-Length
        - Content-Range
      credentials: true
      max_age: 3600
```

#### 2.1.3 `frontend/package.json` - E2Eテストスクリプト追加

```json
"scripts": {
  "test:e2e": "playwright test",
  "test:e2e:ui": "playwright test --ui",
  "test:e2e:headed": "playwright test --headed"
}
```

#### 2.1.4 `frontend/e2e/advanced-search.spec.ts` - E2Eテスト作成

高度な検索機能のE2Eテストファイルを新規作成。

---

### 2.2 実行したコマンド

```bash
# フロントエンドビルド
cd frontend
npm install
npm run build

# Docker再起動（Kong設定反映のため）
docker compose restart kong

# Docker全サービス再起動
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d

# 強制再作成
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d --force-recreate
```

---

## 3. 発生したエラー

### 3.1 フロントエンドエラー

#### 3.1.1 ビルドエラー - モジュール未解決

**エラーメッセージ:**
```
Module not found: Can't resolve 'search-input-query-parser'

./hooks/useAdvancedSearch.ts:5:1
```

**原因:** `npm install` が実行されていなかった

**解決策:** `cd frontend && npm install`

---

#### 3.1.2 CORSエラー

**エラーメッセージ:**
```
クロスオリジン要求をブロックしました: 同一生成元ポリシーにより、
http://localhost:8000/auth/v1/signup にあるリモートリソースの読み込みは拒否されます
(理由: CORS 要求が成功しなかった)。ステータスコード: (null)

TypeError: NetworkError when attempting to fetch resource.
```

**重要な手がかり:** ステータスコードが `(null)` = サーバーが応答していない

---

### 3.2 バックエンドエラー

#### 3.2.1 Dockerコンテナ状態

**診断コマンド:**
```bash
docker ps -a --format "table {{.Names}}\t{{.Status}}"
```

**結果:**
```
NAMES                            STATUS
supabase-imgproxy                Up 9 minutes
supabase-vector                  Up 9 minutes
supabase-mail                    Up 9 minutes
supabase-db                      Up 9 minutes
supabase-analytics               Up 35 seconds
realtime-dev.supabase-realtime   Exited (137)
supabase-kong                    Exited (0)      ← APIゲートウェイ停止
supabase-edge-functions          Exited (137)
supabase-rest                    Exited (137)    ← REST API停止
supabase-auth                    Exited (137)    ← 認証サービス停止
supabase-studio                  Exited (137)
supabase-pooler                  Exited (137)
supabase-meta                    Exited (137)
supabase-storage                 Exited (137)
```

**Exit Code説明:**
- `0`: 正常終了（手動停止）
- `137`: SIGKILL（強制終了、依存関係の失敗による連鎖停止）

---

#### 3.2.2 データベース問題 - `_supabase` データベース不在

**診断コマンド:**
```bash
docker exec supabase-db psql -U postgres -c "\l"
```

**結果:**
```
   Name    |     Owner
-----------+----------------
 postgres  | postgres
 template0 | supabase_admin
 template1 | supabase_admin
```

**問題:** `_supabase` データベースが存在しない

---

#### 3.2.3 Analytics (Logflare) 起動失敗

**Kongログ:**
```
[kong] init.lua:426 declarative config loaded from /home/kong/kong.yml
```
→ Kong設定は正常にロード

**Analyticsログ:**
```
(Postgrex.Error) ERROR 42P01 (undefined_table)
relation "system_metrics" does not exist

query: SELECT s0."id", s0."all_logs_logged", s0."node", ...
FROM "system_metrics" AS s0 WHERE (s0."node" = $1)
```

**原因:**
1. `_supabase` データベースが初期化されていなかった
2. Analytics (Logflare) が必要とするテーブル（`system_metrics`等）が存在しない

---

#### 3.2.4 依存関係の連鎖障害

```
dependency failed to start: container supabase-analytics exited (1)
```

**障害の流れ:**
```
supabase-analytics 起動失敗
    ↓
supabase-kong 起動失敗（analyticsに依存）
    ↓
supabase-auth 起動失敗（kongに依存）
    ↓
supabase-rest 起動失敗
    ↓
その他のサービスも起動失敗
    ↓
フロントエンドからの接続が全て失敗（CORS/NetworkError）
```

---

## 4. 根本原因

### 4.1 直接的な原因

`supabase-analytics` コンテナが `_supabase` データベースに接続できず、必要なテーブル（`system_metrics`）が存在しないため起動に失敗。

### 4.2 推測される背景

- 過去のDocker操作（部分的なリセット、ボリューム不整合など）により、データベースの初期化が不完全な状態だった
- `_supabase` データベースは通常、Supabaseの初期化スクリプトで自動作成されるが、何らかの理由でスキップされた可能性

### 4.3 CORSエラーの真の原因

CORSエラーは「設定の問題」ではなく、**Kongが起動していないこと**が原因。
ステータスコード `(null)` は「サーバーが応答しない」ことを示す。

---

## 5. 解決策

### 5.1 推奨される解決手順

```bash
cd C:\Users\thdyk\Documents\web\supabase-project

# 1. 全コンテナとボリュームを削除（データは消失）
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans

# 2. 再起動（初期化スクリプトが実行される）
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d

# 3. 全サービスがUpになっていることを確認
docker compose ps
```

### 5.2 代替案（データ保持が必要な場合）

```bash
# 1. _supabase データベースを手動作成
docker exec supabase-db psql -U postgres -c "CREATE DATABASE _supabase WITH OWNER postgres;"

# 2. Logflareのマイグレーションを手動実行（複雑）
# → 公式ドキュメント参照が必要
```

---

## 6. 今後の再発防止

### 6.1 確認事項

- Docker操作前に `docker compose ps` で全サービスの状態を確認
- 部分的なリセット（`docker compose down` のみ）は避け、`-v` オプションでボリュームも含めてリセットする
- 変更後は必ず全サービスの起動を確認

### 6.2 推奨される開発フロー

```bash
# 変更前の状態確認
docker compose ps

# 変更適用（Kong設定変更など）
docker compose restart kong

# 変更後の確認
docker compose ps
docker logs supabase-kong --tail 20

# 問題発生時は完全リセット
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d
```

---

## 7. 変更ファイル一覧（参照用）

### 7.1 変更済み（Git status: Modified）

| ファイル | 変更内容 |
|---------|---------|
| `.claude/settings.local.json` | Claude Code設定 |
| `frontend/components/search/SearchFilters.tsx` | switch caseブロックスコープ |
| `frontend/hooks/useAdvancedSearch.ts` | 認証チェック、日付形式統一等 |
| `frontend/package.json` | E2Eテストスクリプト追加 |
| `volumes/api/kong.yml` | CORS設定追加 |
| `volumes/db/init/advanced_search.sql` | p_user_id廃止、auth.uid()使用 |
| `volumes/db/init/data.sql` | publicフラグ追加 |

### 7.2 新規作成（Git status: Untracked）

| ファイル | 内容 |
|---------|-----|
| `frontend/e2e/advanced-search.spec.ts` | E2Eテストファイル |
| `package-lock.json` | npm lockファイル |

---

## 8. 再現手順（別環境で調査する場合）

### 8.1 環境準備

1. このリポジトリをクローン
2. `feature/issue-3-advanced-search` ブランチをチェックアウト
3. `.env.example` を `.env` にコピー

### 8.2 エラー再現

```bash
# 1. 正常に起動
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d

# 2. 全サービスが起動するまで待機（約1-2分）
docker compose ps

# 3. DBボリュームを破損させる（_supabaseを削除）
docker exec supabase-db psql -U postgres -c "DROP DATABASE IF EXISTS _supabase;"

# 4. analyticsを再起動（エラーが発生）
docker compose restart analytics

# 5. 依存サービスも停止
docker compose restart kong auth rest

# 6. フロントエンドでCORSエラーを確認
cd frontend && npm install && npm run dev
# ブラウザで http://localhost:3000/signup にアクセス
```

---

## 9. 関連リンク

- [Supabase Self-Hosting Documentation](https://supabase.com/docs/guides/self-hosting)
- [Kong CORS Plugin](https://docs.konghq.com/hub/kong-inc/cors/)
- [Docker Compose Health Checks](https://docs.docker.com/compose/compose-file/05-services/#healthcheck)
