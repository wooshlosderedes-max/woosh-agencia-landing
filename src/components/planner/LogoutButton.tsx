"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "./Button";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/planner/login");
    router.refresh();
  }

  return (
    <Button variant="small" onClick={handleLogout}>
      Salir
    </Button>
  );
}
