import { cookies } from "next/headers";
import { MOCK_PROFILES } from "./mock-data";
import type { Profile } from "./types";

export const MOCK_PROFILE_COOKIE = "mock_profile_id";

// Solo para desarrollo local sin Supabase: simula "quién está logueado" para
// poder probar la visibilidad admin vs. cliente sin un login real.
// Server-only (usa next/headers) — no importar desde un componente cliente,
// la Server Action para cambiarlo vive en mock-role-actions.ts.
export async function getMockCurrentProfile(): Promise<Profile> {
  const cookieStore = await cookies();
  const id = cookieStore.get(MOCK_PROFILE_COOKIE)?.value ?? MOCK_PROFILES[0].id;
  return MOCK_PROFILES.find((profile) => profile.id === id) ?? MOCK_PROFILES[0];
}
