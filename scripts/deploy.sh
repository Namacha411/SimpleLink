#!/bin/bash
set -euo pipefail

supabase db push
supabase functions deploy hello
supabase functions deploy delete-user
echo "Deploy complete."
