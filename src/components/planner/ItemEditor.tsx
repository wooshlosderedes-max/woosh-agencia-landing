"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCreateBlockNote, BlockNoteViewRaw as BlockNoteView } from "@blocknote/react";
import type { PartialBlock } from "@blocknote/core";
import { es as blockNoteEs } from "@blocknote/core/locales";
import "@blocknote/core/style.css";
import "@blocknote/react/style.css";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { PlannerBlock } from "@/lib/planner/types";
import styles from "./ItemEditor.module.css";

async function uploadFile(file: File): Promise<string> {
  if (!isSupabaseConfigured()) {
    throw new Error("Conectá un proyecto de Supabase para poder subir archivos.");
  }
  const supabase = createClient();
  const path = `${crypto.randomUUID()}-${file.name}`;
  const { error } = await supabase.storage.from("planner-uploads").upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from("planner-uploads").getPublicUrl(path);
  return data.publicUrl;
}

interface ItemEditorProps {
  initialContent: PlannerBlock[];
  onSave: (content: PlannerBlock[]) => Promise<void>;
  editable?: boolean;
}

type SaveStatus = "idle" | "saving" | "saved";

export function ItemEditor({ initialContent, onSave, editable = true }: ItemEditorProps) {
  // El documento persistido es JSON genérico (jsonb) — se castea al tipo de
  // BlockNote acá, en el único punto donde entra al editor.
  const editor = useCreateBlockNote({
    initialContent:
      initialContent.length > 0 ? (initialContent as unknown as PartialBlock[]) : undefined,
    uploadFile,
    dictionary: blockNoteEs,
  });

  const [status, setStatus] = useState<SaveStatus>("idle");
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleSave = useCallback(() => {
    setStatus("saving");
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(async () => {
      await onSave(editor.document as unknown as PlannerBlock[]);
      setStatus("saved");
    }, 800);
  }, [editor, onSave]);

  useEffect(() => {
    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, []);

  return (
    <div className={styles.wrapper}>
      <div className={styles.status}>
        {editable && status === "saving" && "Guardando…"}
        {editable && status === "saved" && "Guardado ✓"}
        {!editable && "Solo lectura"}
      </div>
      <BlockNoteView
        editor={editor}
        theme="light"
        editable={editable}
        onChange={editable ? scheduleSave : undefined}
        className={styles.editor}
      />
    </div>
  );
}
