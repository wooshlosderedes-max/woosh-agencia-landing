"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  OPTION_BASED_TYPES,
  PILL_COLORS,
  PROPERTY_TYPES,
  type DriveAutoSubfolders,
  type PillColor,
  type PropertyOption,
  type PropertyType,
} from "@/lib/planner/types";
import { createDatabaseProperty } from "@/lib/planner/actions";
import { Button } from "./Button";
import { Pill } from "./Pill";
import styles from "./AddPropertyPopover.module.css";

interface AddPropertyPopoverProps {
  databaseId: string;
  groupId: string;
  defaultType?: PropertyType;
  trigger?: ReactNode;
}

export function AddPropertyPopover({
  databaseId,
  groupId,
  defaultType = "text",
  trigger,
}: AddPropertyPopoverProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<PropertyType>(defaultType);
  const [options, setOptions] = useState<PropertyOption[]>([]);
  const [folderName, setFolderName] = useState("");
  const [autoSubfolders, setAutoSubfolders] = useState<DriveAutoSubfolders>("none");
  const [saving, setSaving] = useState(false);

  function reset() {
    setName("");
    setType(defaultType);
    setOptions([]);
    setFolderName("");
    setAutoSubfolders("none");
  }

  function addOptionRow() {
    setOptions((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label: "", color: PILL_COLORS[prev.length % PILL_COLORS.length] },
    ]);
  }

  function updateOptionRow(id: string, patch: Partial<PropertyOption>) {
    setOptions((prev) => prev.map((option) => (option.id === id ? { ...option, ...patch } : option)));
  }

  async function handleSubmit() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const config =
        OPTION_BASED_TYPES.includes(type)
          ? { options: options.filter((option) => option.label.trim()) }
          : type === "drive"
            ? { folder_name: folderName.trim() || undefined, auto_subfolders: autoSubfolders }
            : type === "date"
              ? { is_calendar_source: false }
              : {};
      await createDatabaseProperty({ database_id: databaseId, group_id: groupId, name: name.trim(), type, config });
      reset();
      setOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <span className={styles.wrapper}>
      <button
        type="button"
        className={`${styles.trigger} ${trigger ? styles.triggerCustom : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-label="Agregar propiedad"
      >
        {trigger ?? "+"}
      </button>

      {open && (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} />
          <div className={styles.popover} onClick={(event) => event.stopPropagation()}>
            <input
              className={styles.input}
              placeholder="Nombre de la propiedad"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoFocus
            />
            <select
              className={styles.select}
              value={type}
              onChange={(event) => setType(event.target.value as PropertyType)}
            >
              {PROPERTY_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {OPTION_BASED_TYPES.includes(type) && (
              <div className={styles.optionsList}>
                {options.map((option) => (
                  <div key={option.id} className={styles.optionRow}>
                    <input
                      className={styles.optionInput}
                      placeholder="Opción"
                      value={option.label}
                      onChange={(event) => updateOptionRow(option.id, { label: event.target.value })}
                    />
                    <select
                      className={styles.select}
                      value={option.color}
                      onChange={(event) =>
                        updateOptionRow(option.id, { color: event.target.value as PillColor })
                      }
                    >
                      {PILL_COLORS.map((color) => (
                        <option key={color} value={color}>
                          {color}
                        </option>
                      ))}
                    </select>
                    <Pill color={option.color}>{option.label || "…"}</Pill>
                  </div>
                ))}
                <Button variant="small" type="button" onClick={addOptionRow}>
                  + Opción
                </Button>
              </div>
            )}

            {type === "drive" && (
              <div className={styles.driveRow}>
                <input
                  className={styles.input}
                  placeholder="Nombre de la carpeta raíz"
                  value={folderName}
                  onChange={(event) => setFolderName(event.target.value)}
                />
                <select
                  className={styles.select}
                  value={autoSubfolders}
                  onChange={(event) => setAutoSubfolders(event.target.value as DriveAutoSubfolders)}
                >
                  <option value="none">Sin subcarpetas automáticas</option>
                  <option value="weekly">Subcarpeta nueva cada semana</option>
                  <option value="monthly">Subcarpeta nueva cada mes</option>
                </select>
                <p style={{ fontSize: 12, color: "#666" }}>
                  Todavía no conectamos Google Drive — esto guarda la configuración para cuando lo
                  vinculemos.
                </p>
              </div>
            )}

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
