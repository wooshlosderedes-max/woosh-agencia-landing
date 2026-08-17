import type { ReactNode } from "react";
import styles from "./Window.module.css";

interface WindowProps {
  title: string;
  accent?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Window({ title, accent, action, children, className }: WindowProps) {
  return (
    <div className={`${styles.window} ${className ?? ""}`}>
      <div className={styles.windowHead} style={accent ? { background: accent } : undefined}>
        <div className={styles.dots}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
        <span className={styles.title}>{title}</span>
        {action}
      </div>
      <div className={styles.windowBody}>{children}</div>
    </div>
  );
}
