"use client";

import { useEffect, useRef, useState } from "react";
import type { DatabaseProperty, Profile, PropertyValue as PropertyValueType } from "@/lib/planner/types";
import { Pill } from "./Pill";
import styles from "./PropertyValue.module.css";

interface PropertyValueProps {
  property: DatabaseProperty;
  value: PropertyValueType;
  onChange: (value: PropertyValueType) => void;
  profiles: Profile[];
}

// Los campos de tipeo libre (texto/número) esperan un respiro antes de guardar,
// para no disparar una escritura por cada tecla.
function useDebouncedCommit(onChange: (value: PropertyValueType) => void, delay = 500) {
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timeout.current) clearTimeout(timeout.current); }, []);
  return (value: PropertyValueType) => {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => onChange(value), delay);
  };
}

export function PropertyValue({ property, value, onChange, profiles }: PropertyValueProps) {
  const commitDebounced = useDebouncedCommit(onChange);
  const [textDraft, setTextDraft] = useState(typeof value === "string" ? value : "");
  const [numberDraft, setNumberDraft] = useState(typeof value === "number" ? String(value) : "");

  switch (property.type) {
    case "text":
      return (
        <input
          type="text"
          className={styles.input}
          value={textDraft}
          onChange={(event) => {
            setTextDraft(event.target.value);
            commitDebounced(event.target.value);
          }}
        />
      );

    case "long_text":
      return (
        <textarea
          className={styles.textarea}
          rows={3}
          value={textDraft}
          onChange={(event) => {
            setTextDraft(event.target.value);
            commitDebounced(event.target.value);
          }}
        />
      );

    case "url":
      return (
        <input
          type="url"
          placeholder="https://…"
          className={styles.input}
          value={textDraft}
          onChange={(event) => {
            setTextDraft(event.target.value);
            commitDebounced(event.target.value);
          }}
        />
      );

    case "drive":
      return (
        <input
          type="text"
          placeholder="Subcarpeta o referencia…"
          className={styles.input}
          value={textDraft}
          onChange={(event) => {
            setTextDraft(event.target.value);
            commitDebounced(event.target.value);
          }}
        />
      );

    case "number":
      return (
        <input
          type="number"
          className={styles.input}
          value={numberDraft}
          onChange={(event) => {
            setNumberDraft(event.target.value);
            commitDebounced(event.target.value === "" ? null : Number(event.target.value));
          }}
        />
      );

    case "checkbox":
      return (
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
        />
      );

    case "date":
      return (
        <input
          type="date"
          className={styles.input}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value || null)}
        />
      );

    case "select":
    case "status": {
      const options = property.config.options ?? [];
      return (
        <select
          className={styles.select}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value || null)}
        >
          <option value="">—</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    case "multi_select": {
      const options = property.config.options ?? [];
      const selectedIds = Array.isArray(value) ? value : [];
      const remaining = options.filter((option) => !selectedIds.includes(option.id));
      return (
        <div className={styles.multiSelect}>
          {selectedIds.map((id) => {
            const option = options.find((o) => o.id === id);
            if (!option) return null;
            return (
              <Pill key={id} color={option.color}>
                {option.label}
                <button
                  type="button"
                  className={styles.chipRemove}
                  onClick={() => onChange(selectedIds.filter((selected) => selected !== id))}
                  aria-label={`Quitar ${option.label}`}
                >
                  ×
                </button>
              </Pill>
            );
          })}
          {remaining.length > 0 && (
            <select
              className={styles.addSelect}
              value=""
              onChange={(event) => {
                if (event.target.value) onChange([...selectedIds, event.target.value]);
              }}
            >
              <option value="">+ agregar</option>
              {remaining.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </div>
      );
    }

    case "person": {
      return (
        <select
          className={styles.select}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value || null)}
        >
          <option value="">—</option>
          {profiles.map((profile) => (
            <option key={profile.id} value={profile.id}>
              {profile.full_name ?? profile.id}
            </option>
          ))}
        </select>
      );
    }

    default:
      return null;
  }
}
