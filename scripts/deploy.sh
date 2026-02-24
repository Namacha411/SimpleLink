#!/bin/bash
set -euo pipefail

supabase db push
supabase functions deploy hello
echo "Deploy complete."
