#!/usr/bin/env node
const { execSync } = require('child_process')

const commands = [
  'supabase db push',
  'supabase functions deploy hello',
  'supabase functions deploy delete-user',
  'supabase functions deploy api',
]

for (const cmd of commands) {
  console.log(`\n> ${cmd}`)
  execSync(cmd, { stdio: 'inherit' })
}

console.log('\nDeploy complete.')
