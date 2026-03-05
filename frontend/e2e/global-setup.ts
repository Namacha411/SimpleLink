import { TEST_CONFIG } from './config'

async function globalSetup() {
  const { supabaseUrl, email, password, serviceRoleKey } = TEST_CONFIG

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
      }),
    })

    if (response.status === 422) {
      console.log('[global-setup] Test user already exists.')
    } else if (response.ok) {
      console.log('[global-setup] Test user created successfully.')
    } else {
      const body = await response.text()
      console.warn(`[global-setup] Unexpected response ${response.status}: ${body}`)
    }
  } catch (err) {
    console.warn('[global-setup] Backend unreachable, skipping test user creation:', err)
  }
}

export default globalSetup
