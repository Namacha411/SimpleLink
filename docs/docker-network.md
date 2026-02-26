  1. Docker ネットワーク・ポートの学習リソース

  公式ドキュメント

● Fetch(https://docs.docker.com/network/)
  ⎿  Received 14.9KB (200 OK)

● Fetch(https://docs.docker.com/compose/networking/)
  ⎿  Received 7.2KB (200 OK)

● 2. 具体的な確認方法

  現在の環境で接続を確認する手順:

  ステップ1: Dockerサービスを起動

  # Dockerを起動してください（Docker Desktopなど）

  # Supabaseサービスを起動
  cd C:\Users\thdyk\Documents\web\supabase-project\docker
  docker compose up

  ステップ2: サービスの起動確認

  # 別のターミナルで実行
  docker compose ps

  すべてのサービスがhealthyまたはrunning状態であることを確認してください。

  ステップ3: Backend (Supabase API) の動作確認

  # Kong API Gatewayへの接続確認
  curl http://localhost:8000/

  # 認証APIの確認
  curl http://localhost:8000/auth/v1/health

  # REST APIの確認
  curl -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJhbm9uIiwKICAgICJpc3MiOiAic3VwYWJhc2UtZGVtbyIsCiAgICAiaWF0IjogMTY0MTc2OTIwMCwKICAgICJleHAiOiAxNzk5NTM1NjAwCn0.dc_X5iR_VP_qT0zsiyj_I_OZ2T9FtRU2BBNWN8Bu4GE" http://localhost:8000/rest/v1/
  ステップ4: Frontendを起動

  cd C:\Users\thdyk\Documents\web\supabase-project\frontend
  npm run dev

  ブラウザで http://localhost:3000 を開きます。

  ステップ5: Frontend-Backend接続の確認

  1. ブラウザの開発者ツールを開く (F12)
  2. Networkタブを確認
  3. Consoleでエラーがないか確認
  4. ログイン/サインアップを試して、localhost:8000 へのリクエストが成功するか確認

  3. 接続の仕組み図解

  ┌─────────────────┐          HTTP Request           ┌──────────────────┐
  │   Browser       │ ─────────────────────────────▶  │   Frontend       │
  │  localhost:3000 │                                  │   (Next.js)      │
  └─────────────────┘                                  │   Port 3000      │
                                                       └──────────────────┘
                                                                │
                                                                │ HTTP Request
                                                                │ to localhost:8000
                                                                │
                                                                ▼
                      ┌────────────────────────────────────────────────┐
                      │   Docker Network (supabase_default)            │
                      │                                                │
                      │  ┌──────────────────────────────────────────┐ │
                      │  │  Kong (API Gateway)                      │ │
                      │  │  Port 8000 → Host:8000                   │ │
                      │  └──────────────────────────────────────────┘ │
                      │       │         │              │               │
                      │       │         │              │               │
                      │       ▼         ▼              ▼               │
                      │  ┌────────┐ ┌──────┐     ┌─────────┐         │
                      │  │  Auth  │ │ REST │     │ Storage │         │
                      │  │  :9999 │ │ :3000│     │  :5000  │         │
                      │  └────────┘ └──────┘     └─────────┘         │
                      │       │         │              │               │
                      │       └─────────┴──────────────┘               │
                      │                 │                              │
                      │                 ▼                              │
                      │          ┌────────────┐                       │
                      │          │ PostgreSQL │                       │
                      │          │   :5432    │                       │
                      │          └────────────┘                       │
                      └────────────────────────────────────────────────┘

  重要なポイント

  ポートの種類

  1. コンテナ内部ポート: コンテナ内でサービスが listen しているポート（例: Auth は 9999）     
  2. ホスト公開ポート: ホストマシンからアクセスできるポート（例: Kong は 8000）

  サービス間通信

  - Docker内部: サービス名で通信 (例: http://auth:9999, http://db:5432)
  - ホストから: localhost:公開ポート (例: http://localhost:8000)
  - Frontend→Backend: ブラウザから実行されるため localhost:8000 を使用

  学習リソース

  日本語リソース

  - https://docs.docker.jp/engine/userguide/networking/dockernetworks.html
  - https://docs.docker.jp/compose/networking.html

  英語リソース

  - https://docs.docker.com/network/
  - https://docs.docker.com/compose/networking/
  - https://docs.docker.com/compose/how-tos/networking/

  よくあるトラブルと解決方法

  1. Dockerが起動していない → Docker Desktopを起動
  2. ポートが使用中 → 他のアプリケーションを停止するか、.envでポート変更
  3. CORS エラー → docker/volumes/api/kong.yml で CORS 設定を確認
  4. 接続拒否 → docker compose logs kong でログ確認

  接続確認を試してみて、何かエラーが出たら教えてください。

  Sources:
  - https://docs.docker.com/network/
  - https://docs.docker.com/compose/networking/
