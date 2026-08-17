"use server";

import { cookies } from "next/headers";
import { MOCK_PROFILE_COOKIE } from "./mock-session";

// Server Action separada del helper de lectura (mock-session.ts) — Next.js no
// permite mezclar una acción "use server" con exports server-only comunes en
// el mismo archivo si ese archivo también se importa desde un componente cliente.
export async function setMockCurrentProfile(profileId: string) {
  const cookieStore = await cookies();
  cookieStore.set(MOCK_PROFILE_COOKIE, profileId, { path: "/" });
}
