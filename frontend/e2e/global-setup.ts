import { TEST_CONFIG } from './config'

async function globalSetup() {
  const { supabaseUrl, email, password, serviceRoleKey } = TEST_CONFIG

  if (!serviceRoleKey) {
    console.warn('[global-setup] SERVICE_ROLE_KEY not set – skipping test user creation')
    return
  }

  const adminHeaders = {
    'Content-Type': 'application/json',
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
  }

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
      }),
    })

    if (response.status === 422) {
      console.log('[global-setup] Test user already exists. Updating password...')
      // Fetch the user ID by email to ensure password matches
      const listRes = await fetch(
        `${supabaseUrl}/auth/v1/admin/users?email=${encodeURIComponent(email)}`,
        { headers: adminHeaders }
      )
      if (listRes.ok) {
        const { users } = await listRes.json()
        if (users && users.length > 0) {
          const userId = users[0].id
          await fetch(`${supabaseUrl}/auth/v1/admin/users/${userId}`, {
            method: 'PATCH',
            headers: adminHeaders,
            body: JSON.stringify({ password }),
          })
          console.log('[global-setup] Test user password updated.')
        }
      }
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
