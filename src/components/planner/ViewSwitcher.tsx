import type { PlannerViewMode } from "@/lib/planner/types";
import styles from "./ViewSwitcher.module.css";

const OPTIONS: { value: PlannerViewMode; label: string }[] = [
  { value: "table", label: "Tabla" },
  { value: "kanban", label: "Kanban" },
  { value: "calendar", label: "Calendario" },
];

interface ViewSwitcherProps {
  value: PlannerViewMode;
  onChange: (value: PlannerViewMode) => void;
}

export function ViewSwitcher({ value, onChange }: ViewSwitcherProps) {
  return (
    <div className={styles.switcher}>
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`${styles.tab} ${value === option.value ? styles.active : ""}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
