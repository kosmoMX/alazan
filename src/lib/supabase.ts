import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from '/utils/supabase/info.tsx'

// Construir URL de Supabase
const supabaseUrl = `https://${projectId}.supabase.co`
const supabaseAnonKey = publicAnonKey

// Crear cliente de Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey)