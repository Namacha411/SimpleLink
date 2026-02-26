#!/bin/bash
# supabase/migrations/ を結合して Docker Compose init SQL を生成
set -euo pipefail

MIGRATIONS_DIR="$(dirname "$0")/../../supabase/migrations"
OUTPUT="$(dirname "$0")/../volumes/db/init/data.sql"

cat "$MIGRATIONS_DIR"/*.sql > "$OUTPUT"
echo "Generated $OUTPUT from supabase/migrations/"
