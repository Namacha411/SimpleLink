# Docker Compose ガイド

このドキュメントでは、Supabase ローカル開発環境の Docker Compose 構成と基本的なコマンドについて説明します。

## 構成ファイル

Docker Compose 関連ファイルはすべて `docker/` ディレクトリ以下にあります。

| ファイル | 説明 |
|----------|------|
| `docker/docker-compose.yml` | ベースとなる全サービス定義 |
| `docker/dev/docker-compose.dev.yml` | 開発用の追加設定（メールサーバー等） |
| `docker/docker-compose.s3.yml` | S3ストレージ用のオーバーレイ |

## 起動コマンド

すべての `docker compose` コマンドは `docker/` ディレクトリで実行します。

### 本番モード（メールサーバーなし）

```bash
cd docker && docker compose up
```

- `docker-compose.yml` のみを使用
- メールサーバー（Inbucket）は起動しない
- 新規登録時のメール確認が動作しない

### 開発モード（推奨）

```bash
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up
```

- 両方のファイルをマージして使用
- Inbucket メールサーバーが起動（http://localhost:9000）
- 新規登録、パスワードリセット等のメール機能が動作

### バックグラウンドで起動

```bash
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d
```

## 停止コマンド

**重要**: 起動時と同じファイルを指定する必要があります。

### 開発モードの停止

```bash
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down
```

### 完全リセット（ボリューム削除含む）

```bash
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans
```

## `-f` フラグの仕組み

Docker Compose は複数の `-f` フラグで指定されたファイルをマージします。

```
docker-compose.yml (ベース)
├── studio
├── auth
├── db
└── その他サービス

     ↓ マージ

docker-compose.dev.yml (上書き・追加)
├── studio: ビルド設定を上書き
├── auth: 環境変数を追加
├── db: volumes設定を上書き
└── mail: 新規追加
```

- 後から指定したファイルの設定が優先
- 同じキーは上書き、新しいキーは追加

## コマンドを簡略化する方法

### 方法1: 環境変数 COMPOSE_FILE を使用

```bash
# PowerShell (docker/ ディレクトリで実行)
$env:COMPOSE_FILE="docker-compose.yml;./dev/docker-compose.dev.yml"

# これだけで開発モードとして動作
docker compose up
docker compose down
```

### 方法2: PowerShell エイリアス

PowerShell プロファイル（`$PROFILE`）に追加:

```powershell
function supabase-dev {
    Push-Location docker
    docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml @args
    Pop-Location
}
```

使用例:

```bash
supabase-dev up
supabase-dev down
supabase-dev logs auth
```

## ログ確認

```bash
# 全サービスのログ
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml logs

# 特定サービスのログ
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml logs auth

# リアルタイムでログを追跡
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml logs -f auth
```

## サービス状態確認

```bash
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml ps
```

## 開発用ポート一覧

| ポート | サービス | 用途 |
|--------|----------|------|
| 8000 | Kong | API Gateway (HTTP) / Studio ダッシュボード |
| 8443 | Kong | API Gateway (HTTPS) |
| 9000 | Inbucket | メール確認 Web UI（開発モードのみ） |
| 2500 | Inbucket | SMTP（開発モードのみ） |
| 5555 | Meta | PostgreSQL メタデータ（開発モードのみ） |
| 6543 | Supavisor | PostgreSQL コネクションプーラー |

## トラブルシューティング

### mail コンテナが残ってしまう

停止時に `-f` フラグを忘れると dev 専用コンテナが残ります。

```bash
# 残ったコンテナを確認
docker ps -a

# 手動で削除
docker rm supabase-mail

# または全体をクリーンアップ
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down --remove-orphans
```

### メールが送信されない

1. 開発モードで起動しているか確認
2. `docker/.env` の SMTP 設定を確認:
   ```
   SMTP_HOST=supabase-mail
   SMTP_PORT=2500
   ```
3. auth サービスのログを確認:
   ```bash
   cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml logs auth
   ```
