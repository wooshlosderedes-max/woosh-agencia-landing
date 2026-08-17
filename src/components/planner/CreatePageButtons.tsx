"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PageType } from "@/lib/planner/types";
import { createPage } from "@/lib/planner/actions";
import { Button } from "./Button";
import styles from "./CreatePageButtons.module.css";

interface CreatePageButtonsProps {
  groupId: string;
  parentPageId: string | null;
  groupSlug: string;
}

const OPTIONS: { type: PageType; label: string; defaultTitle: string }[] = [
  { type: "page", label: "+ Página", defaultTitle: "Nueva página" },
  { type: "database", label: "+ Base de datos", defaultTitle: "Nueva base de datos" },
  { type: "board", label: "+ Tablero", defaultTitle: "Nuevo tablero" },
];

export function CreatePageButtons({ groupId, parentPageId, groupSlug }: CreatePageButtonsProps) {
  const router = useRouter();
  const [creating, setCreating] = useState<PageType | null>(null);

  async function handleCreate(type: PageType, defaultTitle: string) {
    setCreating(type);
    try {
      const newPage = await createPage({
        group_id: groupId,
        parent_page_id: parentPageId,
        type,
        title: defaultTitle,
      });
      router.push(`/planner/${groupSlug}/${newPage.id}`);
    } finally {
      setCreating(null);
    }
  }

  return (
    <div className={styles.actions}>
      {OPTIONS.map((option) => (
        <Button
          key={option.type}
          variant="small"
          onClick={() => handleCreate(option.type, option.defaultTitle)}
          disabled={creating !== null}
        >
          {creating === option.type ? "Creando…" : option.label}
        </Button>
      ))}
    </div>
  );
}
