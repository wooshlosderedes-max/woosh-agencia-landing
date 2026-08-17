// Mientras no exista un proyecto de Supabase real (ver README del planificador),
// el resto del módulo cae a datos mock en vez de romper — ver src/lib/planner/data.ts.
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
