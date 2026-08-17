"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updateGroup, updatePage } from "@/lib/planner/actions";
import { Button } from "./Button";
import styles from "./IconPicker.module.css";

interface IconPickerProps {
  icon: string | null;
  iconUrl: string | null;
  entity: { kind: "group" | "page"; id: string };
  editable: boolean;
}

async function uploadIcon(file: File): Promise<string> {
  if (!isSupabaseConfigured()) {
    throw new Error("Conectá un proyecto de Supabase para poder subir imágenes.");
  }
  const supabase = createClient();
  const path = `icons/${crypto.randomUUID()}-${file.name}`;
  const { error } = await supabase.storage.from("planner-uploads").upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from("planner-uploads").getPublicUrl(path);
  return data.publicUrl;
}

export function IconPicker({ icon, iconUrl, entity, editable }: IconPickerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [emojiDraft, setEmojiDraft] = useState(icon ?? "");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function persist(patch: { icon?: string | null; icon_url?: string | null }) {
    if (entity.kind === "group") {
      await updateGroup(entity.id, patch);
    } else {
      await updatePage(entity.id, patch);
    }
    router.refresh();
  }

  async function handleEmojiSave() {
    await persist({ icon: emojiDraft.trim() || null, icon_url: null });
    setOpen(false);
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadIcon(file);
      await persist({ icon_url: url });
      setOpen(false);
    } finally {
      setUploading(false);
    }
  }

  if (!editable) {
    return (
      <span className={`${styles.trigger} ${styles.triggerStatic}`}>
        {iconUrl ? (
          <Image src={iconUrl} alt="" width={44} height={44} unoptimized className={styles.triggerImg} />
        ) : (
          icon ?? "📄"
        )}
      </span>
    );
  }

  return (
    <span className={styles.wrapper}>
      <button type="button" className={styles.trigger} onClick={() => setOpen((v) => !v)}>
        {iconUrl ? (
          <Image src={iconUrl} alt="" width={44} height={44} unoptimized className={styles.triggerImg} />
        ) : (
          (icon ?? "📄")
        )}
      </button>

      {open && (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} />
          <div className={styles.popover} onClick={(event) => event.stopPropagation()}>
            <input
              className={styles.input}
              value={emojiDraft}
              onChange={(event) => setEmojiDraft(event.target.value)}
              placeholder="😀"
              maxLength={8}
              autoFocus
            />
            <Button variant="small" type="button" onClick={handleEmojiSave}>
              Guardar emoji
            </Button>
            <span className={styles.hint}>— o —</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFileChange}
            />
            <Button
              variant="small"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Subiendo…" : "Subir imagen"}
            </Button>
          </div>
        </>
      )}
    </span>
  );
}
