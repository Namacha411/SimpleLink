# Supabase Studio（管理画面）アクセスガイド

このドキュメントでは、Supabase Studioへのアクセス方法を説明します。

## アクセス方法

Supabase Studioは Kong API Gateway経由でアクセスします。

**URL**: http://localhost:8000

## Basic認証

Studioにアクセスすると、ブラウザのBasic認証ダイアログが表示されます。

| 項目 | 値 |
|------|-----|
| ユーザー名 | `supabase` |
| パスワード | `docker/.env`の`DASHBOARD_PASSWORD`で設定した値 |

デフォルトパスワード（`docker/.env.example`）: `this_password_is_insecure_and_should_be_updated`

## パスワードの変更方法

1. `docker/.env`ファイルを開く
2. `DASHBOARD_PASSWORD`の値を変更
3. Supabaseを再起動

```bash
# 再起動
cd docker && docker compose down
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d
```

## トラブルシューティング

### ポート8082でアクセスできない

**症状**: `http://localhost:8082` にアクセスしても接続できない

**原因**: Studioコンテナは内部ネットワークでポート3000を使用しており、外部には直接公開されていません。Kong経由（ポート8000）でアクセスする必要があります。

**解決方法**: `http://localhost:8000` にアクセスしてください。

### 認証ダイアログが表示されない

**症状**: アクセスしても認証ダイアログが表示されない

**考えられる原因と対処**:

1. **ブラウザのキャッシュ**: シークレットモード（プライベートブラウジング）で試す
2. **以前の認証情報が残っている**: ブラウザの保存済み認証情報をクリア
3. **Kongが正しく起動していない**: `docker compose ps` でサービス状態を確認

```bash
# サービス状態を確認
cd docker && docker compose ps

# Kongのログを確認
cd docker && docker compose logs kong
```

### 認証に失敗する

**症状**: ユーザー名・パスワードを入力しても認証に失敗する

**確認事項**:

1. ユーザー名が `supabase` であること（大文字・小文字に注意）
2. `.env`ファイルの`DASHBOARD_PASSWORD`の値を確認
3. 変更後に再起動したか確認

```bash
# docker/.envの設定を確認
grep DASHBOARD_PASSWORD docker/.env
```

## 技術的な背景

### なぜKong経由なのか？

Supabase Studioは内部的にはポート3000で動作していますが、セキュリティのため直接外部には公開されていません。代わりにKong API Gatewayがリバースプロキシとして機能し、Basic認証を提供しています。

### Kong設定の参照

Kongの設定は `docker/volumes/api/kong.yml` に定義されています。Studioへのルーティングは以下のように設定されています:

- `/` へのアクセスがStudioサービス（内部ポート3000）に転送される
- Basic認証プラグインにより保護されている

## 関連ドキュメント

- [開発環境セットアップガイド](./getting-started.md)
- [Docker Composeガイド](./docker-compose-guide.md)
- [プロジェクト構造](./project-structure.md)
