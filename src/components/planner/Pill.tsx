import type { ReactNode } from "react";
import pillStyles from "./Pill.module.css";
import colors from "./colors.module.css";

const COLOR_CLASS: Record<string, string> = {
  yellow: colors.bgYellow,
  cyan: colors.bgCyan,
  pink: colors.bgPink,
  green: colors.bgGreen,
  orange: colors.bgOrange,
  blue: colors.bgBlue,
  cream: colors.bgCream,
};

interface PillProps {
  children: ReactNode;
  color?: keyof typeof COLOR_CLASS;
  className?: string;
}

export function Pill({ children, color, className }: PillProps) {
  const colorClass = color ? COLOR_CLASS[color] : "";
  return <span className={`${pillStyles.pill} ${colorClass} ${className ?? ""}`}>{children}</span>;
}
