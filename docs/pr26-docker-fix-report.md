# PR #26 Docker環境復旧レポート

**作成日**: 2026-01-25
**対象ブランチ**: feature/issue-3-advanced-search

---

## 概要

PR #26のCodeRabbitレビュー対応後、Docker環境が起動しなくなる問題が発生。原因を特定し、修正を実施した。

---

## 発生した問題

### 症状
- `supabase-analytics`コンテナが起動失敗
- 連鎖的に`kong`, `auth`, `rest`等のサービスが停止
- フロントエンドでCORSエラーとして表面化

### 根本原因

```
volumes/db/data/ に既存PostgreSQLデータが存在
    ↓
PostgreSQL initdb がスキップ
    ↓
_supabase.sql が実行されない
    ↓
_supabase データベースが作成されない
    ↓
analytics 起動失敗（_supabaseデータベースに接続できない）
    ↓
kong → auth → rest → 連鎖停止
```

バインドマウント `./volumes/db/data` に以前のPostgreSQLデータが残存していたため、コンテナ再作成時にinitdbがスキップされ、必要なデータベース初期化が行われなかった。

---

## 実施した修正

### 1. docker-compose.yml の変更

**変更箇所1**: 406行目 - バインドマウントを名前付きボリュームに変更

```yaml
# 変更前
- ./volumes/db/data:/var/lib/postgresql/data:Z

# 変更後
- db-data:/var/lib/postgresql/data
```

**変更箇所2**: 534-536行目 - volumesセクションに`db-data`を追加

```yaml
# 変更前
volumes:
  db-config:

# 変更後
volumes:
  db-config:
  db-data:
```

**理由**: 名前付きボリュームを使用することで、`docker compose down -v`で確実にボリュームを削除でき、データベースの完全リセットが可能になる。

### 2. volumes/db/init/data.sql の変更

**変更箇所**: 94-96行目 - storage.bucketsへの挿入文を修正

```sql
-- 変更前
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-images', 'note-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 変更後
INSERT INTO storage.buckets (id, name)
VALUES ('note-images', 'note-images')
ON CONFLICT (id) DO NOTHING;
```

**理由**: 使用しているSupabase Postgresイメージ（15.8.1.085）の`storage.buckets`テーブルには`public`カラムが存在しないため、挿入時にエラーが発生していた。

---

## 復旧手順

実行したコマンド:

```bash
# 1. 全コンテナを停止・削除
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down --remove-orphans

# 2. 名前付きボリュームを削除
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v

# 3. 匿名ボリュームも削除
docker volume prune -f

# 4. バインドマウントの残存データを削除
rm -rf ./volumes/db/data/*

# 5. サービス再起動
docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d
```

---

## 検証結果

### サービス起動状態

| サービス | 状態 |
|---------|------|
| supabase-db | Up |
| supabase-analytics | Up |
| supabase-kong | Up |
| supabase-auth | Up |
| supabase-rest | Up |
| supabase-studio | Up |
| supabase-meta | Up |
| supabase-storage | Up |
| supabase-edge-functions | Up |
| supabase-pooler | Up |
| supabase-imgproxy | Up |
| supabase-vector | Up |
| supabase-mail | Up |
| realtime-dev.supabase-realtime | Up |

### データベース確認

```
_supabase データベース: 存在確認 ✓
notes テーブル: 存在確認 ✓
search_notes_advanced 関数: 存在確認 ✓
note-images バケット: 存在確認 ✓
RLSポリシー (4件): 設定確認 ✓
```

---

## 今後の予防策

1. **名前付きボリューム使用の徹底**
   - `docker compose down -v`で確実にリセット可能

2. **完全リセット手順の使用**
   - 部分的なリセットを避け、`reset.sh`または上記手順を使用

3. **Supabaseイメージバージョンの確認**
   - スキーマ変更がある場合、SQLスクリプトの互換性を確認

---

## 関連ファイル

- `docker-compose.yml` - メインのDocker Compose設定
- `dev/docker-compose.dev.yml` - 開発用オーバーレイ
- `volumes/db/init/data.sql` - アプリケーションスキーマ
- `volumes/db/init/advanced_search.sql` - 高度な検索関数
- `volumes/db/_supabase.sql` - Supabase内部データベース初期化
