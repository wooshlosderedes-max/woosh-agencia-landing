"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { GroupTreeNode } from "@/lib/planner/actions";
import { Sidebar } from "./Sidebar";
import { LogoutButton } from "./LogoutButton";
import { MockRoleSwitcher } from "./MockRoleSwitcher";
import styles from "./PlannerShell.module.css";

interface PlannerShellProps {
  tree: GroupTreeNode[];
  configured: boolean;
  userEmail: string | null;
  mockProfileId: string | null;
  children: ReactNode;
}

export function PlannerShell({
  tree,
  configured,
  userEmail,
  mockProfileId,
  children,
}: PlannerShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.hamburger}
          aria-label="Abrir menú"
          onClick={() => setSidebarOpen((value) => !value)}
        >
          ☰
        </button>
        <Link href="/planner" className={styles.brand}>
          WOOSH! <span>Planificador</span>
        </Link>
        <div className={styles.headerRight}>
          {!configured && <span className={styles.badge}>Modo desarrollo (sin Supabase)</span>}
          {userEmail && <span className={styles.badge}>{userEmail}</span>}
          {configured && userEmail && <LogoutButton />}
        </div>
      </header>
      <div className={styles.body}>
        <Sidebar tree={tree} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className={styles.main}>{children}</main>
      </div>
      {!configured && <MockRoleSwitcher currentProfileId={mockProfileId} />}
    </div>
  );
}
