import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Crear una sola instancia del cliente
let supabaseInstance = null

if (!supabaseInstance) {
  supabaseInstance = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false // Evita problemas con múltiples instancias
    }
  })
}

export const supabase = supabaseInstance
