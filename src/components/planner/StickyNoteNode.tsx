"use client";

import { useState } from "react";
import { Handle, Position } from "@xyflow/react";
import { PILL_COLORS, type PillColor, type StickyNoteData } from "@/lib/planner/types";
import styles from "./StickyNoteNode.module.css";

export interface StickyNoteNodeProps {
  id: string;
  data: StickyNoteData;
  editable: boolean;
  onTextChange: (id: string, text: string) => void;
  onColorChange: (id: string, color: PillColor) => void;
  onDelete: (id: string) => void;
}

const HANDLE_POSITIONS = [Position.Top, Position.Right, Position.Bottom, Position.Left];

export function StickyNoteNode({
  id,
  data,
  editable,
  onTextChange,
  onColorChange,
  onDelete,
}: StickyNoteNodeProps) {
  const [showTools, setShowTools] = useState(false);

  return (
    <div
      className={styles.note}
      style={{ background: `var(--${data.color})` }}
      onMouseEnter={() => setShowTools(true)}
      onMouseLeave={() => setShowTools(false)}
    >
      {HANDLE_POSITIONS.map((position) => (
        <Handle
          key={position}
          type="source"
          position={position}
          id={position}
          className={styles.handle}
          isConnectable={editable}
        />
      ))}
      <textarea
        className={styles.textarea}
        value={data.text}
        readOnly={!editable}
        onChange={(event) => onTextChange(id, event.target.value)}
        placeholder="Escribí una nota…"
      />
      {editable && showTools && (
        <div className={styles.tools}>
          {PILL_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              className={styles.swatch}
              style={{ background: `var(--${color})` }}
              onClick={() => onColorChange(id, color)}
              aria-label={`Color ${color}`}
            />
          ))}
          <button
            type="button"
            className={styles.deleteBtn}
            onClick={() => onDelete(id)}
            aria-label="Borrar nota"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
