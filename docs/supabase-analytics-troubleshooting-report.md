# Supabase Analytics 起動失敗問題 - トラブルシューティングレポート

**作成日**: 2026-01-25
**環境**: supabase-sandbox (Windows + WSL + Docker)
**ステータス**: 解決済み

---

## 1. 問題の概要

### 発生したエラー

```
FATAL 3D000 (invalid_catalog_name) database "_supabase" does not exist
```

### 影響範囲

`supabase-analytics` (Logflare) が起動に失敗し、以下のサービスが連鎖的に停止：

| サービス | 状態 | 原因 |
|---------|------|------|
| analytics | FAILED | `_supabase` DB が存在しない |
| kong | 起動待機 | analytics の healthcheck 待ち |
| auth | 起動待機 | analytics の healthcheck 待ち |
| rest | 起動待機 | analytics の healthcheck 待ち |
| studio | 起動待機 | analytics の healthcheck 待ち |
| meta | 起動待機 | analytics の healthcheck 待ち |
| functions | 起動待機 | analytics の healthcheck 待ち |
| pooler | 起動待機 | analytics の healthcheck 待ち |

フロントエンドでは **CORS エラー** として表面化。

---

## 2. 根本原因の分析

### 2.1 直接原因

PostgreSQL の初期化スクリプト (`initdb.d`) がスキップされ、`_supabase` データベースが作成されなかった。

### 2.2 間接原因

| 原因 | 詳細 |
|------|------|
| **匿名ボリュームの残存** | `docker compose down -v` は名前付きボリュームのみ削除。匿名ボリュームは削除されない |
| **PostgreSQL の仕様** | データディレクトリにファイルが存在すると `initdb.d` スクリプトは実行されない |
| **WSL パーミッション問題** | バインドマウント (`./volumes/db/data`) で `chmod` が失敗 |

### 2.3 依存関係の連鎖

```
vector (healthy)
    ↓
db (healthy) → analytics (FAILED: _supabase不在)
                   ↓
              kong, auth, rest, studio, meta, functions, pooler (起動待機)
```

---

## 3. 関連する GitHub Issues

### 3.1 supabase/cli#2737 - v1.203.0 で analytics が unhealthy

**URL**: https://github.com/supabase/cli/issues/2737
**状態**: OPEN

**概要**:
> v1.203.0 will not start without either disabling health checks or disabling analytics

**再現手順**:
1. analytics が有効な状態で動作確認
2. `supabase stop`
3. v1.200.3 から v1.203.0 にアップデート
4. `supabase start` → 失敗

**回避策**:
```bash
# ヘルスチェックを無視
supabase start --ignore-health-check

# または analytics を無効化 (config.toml)
[analytics]
enabled = false
```

---

### 3.2 supabase/cli#2742 - v1.203.0 以降で起動不可

**URL**: https://github.com/supabase/cli/issues/2742
**状態**: OPEN

#2737 と同じ問題の重複報告。v1.203.0 へのアップデート後に発生。

---

### 3.3 supabase/supabase#30232 - パスワード変更後に analytics エラー

**URL**: https://github.com/supabase/supabase/issues/30232
**状態**: CLOSED

**エラーメッセージ**:
```
FATAL 28P01 (invalid_password) password authentication failed for user "supabase_admin"
```

**原因**: `.env` でパスワードを変更後、既存のボリュームに古い認証情報が残存。

**教訓**: 環境変数の変更は、初回起動前に行うか、ボリュームを完全に削除してから行う。

---

### 3.4 supabase/supabase#16962 - analytics コンテナ起動失敗

**URL**: https://github.com/supabase/supabase/issues/16962
**状態**: CLOSED

Kong の設定ファイル (`kong.yml`) の heredoc 構文エラーが原因だったケース。

---

### 3.5 Discussion #20211 - analytics is unhealthy

**URL**: https://github.com/orgs/supabase/discussions/20211

**報告されたエラー**:
- `no schema has been selected to create in`
- `relation 'sources' does not exist`
- `relation 'system_metrics' does not exist`

**解決策**:
1. logflare イメージのバージョンを 1.14.2 → 1.10.0 にダウングレード
2. `docker system prune -a` + ボリューム削除 + 再起動
3. 環境変数は `docker compose pull` の前に設定

---

## 4. 実施した修正

### 4.1 docker-compose.yml の変更

**変更前** (バインドマウント):
```yaml
volumes:
  - ./volumes/db/data:/var/lib/postgresql/data:Z
```

**変更後** (名前付きボリューム):
```yaml
volumes:
  - db-data:/var/lib/postgresql/data

volumes:
  db-config:
  db-data:  # 追加
```

**理由**:
- WSL 環境でのパーミッション問題を回避
- `docker compose down -v` で確実に削除可能

### 4.2 ボリュームのクリーンアップ

```powershell
# コンテナ停止
docker compose down --remove-orphans

# 未使用ボリュームを削除（匿名ボリューム含む）
docker volume prune -f

# 再起動
docker compose up -d
```

### 4.3 修正結果

```
$ docker exec supabase-db psql -U postgres -c "\l"
   Name    |     Owner
-----------+----------------
 _supabase | supabase_admin  ← 正常に作成された
 postgres  | postgres
 template0 | supabase_admin
 template1 | supabase_admin

$ curl http://localhost:4000/health
{"status":"ok","nodes":["logflare@127.0.0.1"],...}
```

全 13 サービスが正常起動。

---

## 5. 予防策

### 5.1 名前付きボリュームを使用する

```yaml
# 推奨
volumes:
  - db-data:/var/lib/postgresql/data

# 非推奨（匿名ボリューム）
volumes:
  - /var/lib/postgresql/data
```

### 5.2 完全リセット手順

```powershell
# 1. コンテナと名前付きボリュームを削除
docker compose down -v --remove-orphans

# 2. 匿名ボリュームも含めて削除
docker volume prune -f

# 3. 再起動
docker compose up -d
```

### 5.3 環境変数の変更タイミング

- **推奨**: 初回起動前に `.env` を設定
- **非推奨**: 起動後に変更（ボリューム内の認証情報と不整合）

変更が必要な場合は、ボリュームを完全に削除してから変更する。

### 5.4 analytics を無効化する（不要な場合）

```toml
# config.toml (supabase CLI の場合)
[analytics]
enabled = false
```

```yaml
# docker-compose.yml から analytics セクションを削除
# 他サービスの depends_on から analytics を削除
```

---

## 6. 最小再現環境

問題の検証用に `minimal-repro/` ディレクトリを作成。

```
minimal-repro/
├── docker-compose.yml       # db + analytics のみ
├── .env                     # 環境変数
├── volumes/db/
│   ├── _supabase.sql        # DB作成スクリプト
│   └── logs.sql             # スキーマ作成スクリプト
├── scripts/
│   ├── repro-error.ps1      # エラー再現
│   └── fix-database.ps1     # 修正スクリプト
└── README.md
```

### 使用方法

```powershell
cd minimal-repro

# エラー再現
.\scripts\repro-error.ps1

# 修正
.\scripts\fix-database.ps1
```

---

## 7. 参考リンク

### 公式ドキュメント
- [Self-Hosting with Docker](https://supabase.com/docs/guides/self-hosting/docker)
- [Self-Hosting Analytics](https://supabase.com/docs/reference/self-hosting-analytics/introduction)

### GitHub Issues
- [cli#2737 - v1.203.0 analytics unhealthy](https://github.com/supabase/cli/issues/2737)
- [cli#2742 - Supabase will not start after v1.203.0](https://github.com/supabase/cli/issues/2742)
- [supabase#30232 - Container supabase-analytics error](https://github.com/supabase/supabase/issues/30232)
- [supabase#16962 - analytics container fail to start](https://github.com/supabase/supabase/issues/16962)
- [supabase#40719 - analytics not working in production](https://github.com/supabase/supabase/issues/40719)
- [supabase#27153 - Analytics and Realtime doesn't work](https://github.com/supabase/supabase/issues/27153)

### GitHub Discussions
- [Discussion #20211 - analytics is unhealthy](https://github.com/orgs/supabase/discussions/20211)

### コミュニティ
- [AnswerOverflow - _supabase does not exist](https://www.answeroverflow.com/m/1327694447382757548)

---

## 8. まとめ

| 項目 | 内容 |
|------|------|
| **問題** | `_supabase` DB が存在せず analytics が起動失敗 |
| **原因** | 匿名ボリュームの残存 + PostgreSQL initdb の仕様 |
| **解決策** | 名前付きボリュームへの変更 + `docker volume prune` |
| **予防策** | 名前付きボリューム使用、完全リセット手順の徹底 |
| **関連 Issue** | cli#2737, cli#2742, supabase#30232 など多数 |
