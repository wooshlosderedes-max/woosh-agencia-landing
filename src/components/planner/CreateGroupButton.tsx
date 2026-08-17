"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Group } from "@/lib/planner/types";
import { createGroup } from "@/lib/planner/actions";
import { slugify } from "@/lib/planner/slugify";
import { Button } from "./Button";
import styles from "./CreateGroupButton.module.css";

interface CreateGroupButtonProps {
  groups: Group[];
}

export function CreateGroupButton({ groups }: CreateGroupButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [saving, setSaving] = useState(false);

  const slug = slugify(name);

  async function handleSubmit() {
    if (!name.trim() || !slug) return;
    setSaving(true);
    try {
      const group = await createGroup({
        name: name.trim(),
        slug,
        parent_group_id: parentId || null,
      });
      setName("");
      setParentId("");
      setOpen(false);
      router.push(`/planner/${group.slug}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <span className={styles.wrapper}>
      <Button variant="primary" type="button" onClick={() => setOpen((value) => !value)}>
        + Nuevo grupo
      </Button>

      {open && (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} />
          <div className={styles.popover} onClick={(event) => event.stopPropagation()}>
            <input
              className={styles.input}
              placeholder="Nombre del grupo"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoFocus
            />
            {slug && <span className={styles.slugPreview}>/planner/{slug}</span>}
            <select
              className={styles.select}
              value={parentId}
              onChange={(event) => setParentId(event.target.value)}
            >
              <option value="">Sin grupo padre (cliente nuevo)</option>
              {groups
                .filter((group) => !group.parent_group_id)
                .map((group) => (
                  <option key={group.id} value={group.id}>
                    Sub-cuenta de {group.name}
                  </option>
                ))}
            </select>
            <div className={styles.actions}>
              <Button variant="primary" type="button" onClick={handleSubmit} disabled={saving}>
                {saving ? "Creando…" : "Crear"}
              </Button>
              <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </>
      )}
    </span>
  );
}
