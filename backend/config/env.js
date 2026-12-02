/* eslint-disable @typescript-eslint/no-require-imports */
const path = require('node:path')

require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true })

const required = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'JWT_SECRET', 'REFRESH_SECRET']
const missing = required.filter((name) => !process.env[name])

if (missing.length) {
  throw new Error(
    `Missing backend environment variables: ${missing.join(', ')}. Fill in backend/.env using backend/.env.example.`
  )
}
