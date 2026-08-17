import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentProfile, getGroupTree } from "@/lib/planner/actions";
import { PlannerShell } from "@/components/planner/PlannerShell";

export default async function PlannerShellLayout({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [profile, tree] = await Promise.all([getCurrentProfile(), getGroupTree()]);

  let userEmail: string | null = null;
  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  }

  return (
    <PlannerShell
      tree={tree}
      configured={configured}
      userEmail={userEmail}
      mockProfileId={configured ? null : (profile?.id ?? null)}
    >
      {children}
    </PlannerShell>
  );
}
