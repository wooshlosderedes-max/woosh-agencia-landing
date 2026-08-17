"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  OPTION_BASED_TYPES,
  PILL_COLORS,
  type DatabaseProperty,
  type PillColor,
  type PropertyOption,
} from "@/lib/planner/types";
import { deleteDatabaseProperty, updateDatabaseProperty } from "@/lib/planner/actions";
import { Pill } from "./Pill";
import styles from "./PropertyMenu.module.css";

type Mode = "menu" | "rename" | "options";

interface PropertyMenuProps {
  property: DatabaseProperty;
}

export function PropertyMenu({ property }: PropertyMenuProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("menu");
  const [nameDraft, setNameDraft] = useState(property.name);
  const [options, setOptions] = useState<PropertyOption[]>(property.config.options ?? []);

  const hasOptions = OPTION_BASED_TYPES.includes(property.type);

  function closeAll() {
    setOpen(false);
    setMode("menu");
  }

  async function handleRenameSave() {
    const value = nameDraft.trim();
    if (value && value !== property.name) {
      await updateDatabaseProperty(property.id, { name: value });
      router.refresh();
    }
    closeAll();
  }

  async function handleDelete() {
    if (!window.confirm(`¿Borrar la propiedad "${property.name}"?`)) return;
    await deleteDatabaseProperty(property.id);
    router.refresh();
    closeAll();
  }

  async function handleToggleCalendarSource() {
    await updateDatabaseProperty(property.id, {
      config: { ...property.config, is_calendar_source: !property.config.is_calendar_source },
    });
    router.refresh();
    closeAll();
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

  function removeOptionRow(id: string) {
    setOptions((prev) => prev.filter((option) => option.id !== id));
  }

  async function handleSaveOptions() {
    await updateDatabaseProperty(property.id, {
      config: { ...property.config, options: options.filter((option) => option.label.trim()) },
    });
    router.refresh();
    closeAll();
  }

  return (
    <span
      className={styles.wrapper}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        className={`${styles.trigger} ${hovered || open ? styles.triggerVisible : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-label={`Opciones de ${property.name}`}
      >
        ⋯
      </button>

      {open && (
        <>
          <div className={styles.backdrop} onClick={closeAll} />
          <div className={styles.menu} onClick={(event) => event.stopPropagation()}>
            {mode === "menu" && (
              <>
                <button type="button" className={styles.menuItem} onClick={() => setMode("rename")}>
                  ✏️ Renombrar
                </button>
                {hasOptions && (
                  <button type="button" className={styles.menuItem} onClick={() => setMode("options")}>
                    🎨 Editar opciones
                  </button>
                )}
                {property.type === "date" && (
                  <button type="button" className={styles.menuItem} onClick={handleToggleCalendarSource}>
                    📅{" "}
                    {property.config.is_calendar_source
                      ? "Quitar como fecha del Calendario"
                      : "Usar como fecha del Calendario"}
                  </button>
                )}
                <button
                  type="button"
                  className={`${styles.menuItem} ${styles.menuItemDanger}`}
                  onClick={handleDelete}
                >
                  🗑️ Borrar propiedad
                </button>
              </>
            )}

            {mode === "rename" && (
              <>
                <input
                  className={styles.renameInput}
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  autoFocus
                  onKeyDown={(event) => event.key === "Enter" && handleRenameSave()}
                />
                <button type="button" className={styles.menuItem} onClick={handleRenameSave}>
                  Guardar
                </button>
              </>
            )}

            {mode === "options" && (
              <div className={styles.optionsEditor}>
                {options.map((option) => (
                  <div key={option.id} className={styles.optionRow}>
                    <input
                      className={styles.optionInput}
                      value={option.label}
                      onChange={(event) => updateOptionRow(option.id, { label: event.target.value })}
                    />
                    <select
                      className={styles.optionSelect}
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
                    <button
                      type="button"
                      className={styles.menuItemDanger}
                      onClick={() => removeOptionRow(option.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button type="button" className={styles.menuItem} onClick={addOptionRow}>
                  + Opción
                </button>
                <button type="button" className={styles.menuItem} onClick={handleSaveOptions}>
                  Guardar
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </span>
  );
}
