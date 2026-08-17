import Link from "next/link";
import type { Group, Page } from "@/lib/planner/types";
import styles from "./Breadcrumb.module.css";

interface BreadcrumbProps {
  groups: Group[]; // grupo raíz primero, grupo actual al final
  pages?: Page[]; // página raíz primero, página actual al final
  itemTitle?: string; // si estamos en el detalle de un ítem
}

interface Segment {
  label: string;
  href: string | null;
  icon?: string | null;
}

export function Breadcrumb({ groups, pages = [], itemTitle }: BreadcrumbProps) {
  const segments: Segment[] = [];
  const lastGroupSlug = groups[groups.length - 1]?.slug;

  groups.forEach((group, index) => {
    const isFinal = index === groups.length - 1 && pages.length === 0 && !itemTitle;
    segments.push({
      label: group.name,
      href: isFinal ? null : `/planner/${group.slug}`,
      icon: group.icon,
    });
  });

  pages.forEach((page, index) => {
    const isFinal = index === pages.length - 1 && !itemTitle;
    segments.push({
      label: page.title,
      href: isFinal ? null : `/planner/${lastGroupSlug}/${page.id}`,
      icon: page.icon,
    });
  });

  if (itemTitle) {
    segments.push({ label: itemTitle, href: null });
  }

  return (
    <nav className={styles.breadcrumb} aria-label="Ruta">
      {segments.map((segment, index) => (
        <span key={index} className={styles.segment}>
          {index > 0 && <span className={styles.sep}>/</span>}
          {segment.href ? (
            <Link href={segment.href} className={styles.link}>
              {segment.icon ? `${segment.icon} ` : ""}
              {segment.label}
            </Link>
          ) : (
            <span className={styles.current}>
              {segment.icon ? `${segment.icon} ` : ""}
              {segment.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
