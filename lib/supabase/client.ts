import { createBrowserClient } from '@supabase/ssr'

const SUPABASE_URL = 'https://qpywagmqasxkxdltaryw.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFweXdhZ21xYXN4a3hkbHRhcnl3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzMDcxMTcsImV4cCI6MjA4OTg4MzExN30.v9n-3l45IszA78Yxgbiz8TqfnGlDehBgIM4NdAXD7mg'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || SUPABASE_ANON_KEY,
  )
}
