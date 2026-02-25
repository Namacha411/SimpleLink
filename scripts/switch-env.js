#!/usr/bin/env node
const { execSync } = require('child_process')
const path = require('path')
const fs = require('fs')

const target = process.argv[2]
const scriptDir = __dirname
const envFile = path.join(scriptDir, '../frontend/.env.local')
const cloudFile = path.join(scriptDir, '../frontend/.env.cloud')

function showUsage() {
  console.log('Usage: node scripts/switch-env.js [local|cloud]')
  console.log('')
  console.log('  local  - ローカル Supabase CLI (supabase start が必要)')
  console.log('  cloud  - 本番 Supabase Cloud')
  if (fs.existsSync(envFile)) {
    const current = fs.readFileSync(envFile, 'utf8')
      .split('\n').find(l => l.startsWith('NEXT_PUBLIC_SUPABASE_URL='))
    if (current) console.log(`\n現在: ${current.split('=')[1]}`)
  }
  process.exit(1)
}

if (target === 'local') {
  let status = ''
  try {
    const projectRoot = path.join(scriptDir, '..')
    const cmd = process.platform === 'win32' ? 'npx supabase status' : 'npx supabase status'
    status = execSync(cmd, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], cwd: projectRoot })
  } catch (e) {
    // 一部サービスが停止していても stdout に情報が入っている場合がある
    status = (e.stdout || '') + (e.stderr || '')
  }

  // 新形式: "Publishable │ sb_publishable_xxx" または旧形式: "anon key: eyJ..."
  const match = status.match(/anon key:\s+(\S+)/) ||
                status.match(/(sb_publishable_\S+)/)

  if (!match) {
    console.error("Error: ローカルSupabaseが起動していません。先に 'supabase start' を実行してください。")
    process.exit(1)
  }

  fs.writeFileSync(envFile,
    `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321\n` +
    `NEXT_PUBLIC_SUPABASE_ANON_KEY=${match[1]}\n`
  )
  console.log('✓ ローカル Supabase CLI (http://127.0.0.1:54321) に切り替えました')
  console.log('  Studio: http://127.0.0.1:54323')

} else if (target === 'cloud') {
  if (!fs.existsSync(cloudFile)) {
    console.error(`Error: ${cloudFile} が見つかりません。`)
    process.exit(1)
  }
  fs.copyFileSync(cloudFile, envFile)
  console.log('✓ 本番 Supabase Cloud に切り替えました')

} else {
  showUsage()
}
