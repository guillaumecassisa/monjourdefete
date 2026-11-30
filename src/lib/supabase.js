import { createClient } from '@supabase/supabase-js'

// Projet Supabase (tables préfixées mjf_). Clé publique : protégée par les règles RLS.
export const SUPABASE_URL = 'https://oemmacdxrkbdkghuvwut.supabase.co'
const SUPABASE_KEY = 'sb_publishable_HaoziaZ164U4ZP5zTR182g_zKXkUq04'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true, storageKey: 'mjf-auth' },
})

export const photoUrl = (path) =>
  path ? `${SUPABASE_URL}/storage/v1/object/public/mjf-photos/${path}` : null

export async function rpc(fn, args) {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw error
  return data
}
