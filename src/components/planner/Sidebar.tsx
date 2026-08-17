"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { GroupTreeNode } from "@/lib/planner/actions";
import styles from "./Sidebar.module.css";

interface SidebarProps {
  tree: GroupTreeNode[];
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ tree, open, onClose }: SidebarProps) {
  return (
    <>
      <div
        className={open ? styles.overlayVisible : styles.overlayHidden}
        onClick={onClose}
      />
      <nav className={`${styles.sidebar} ${open ? styles.sidebarOpenMobile : styles.sidebarClosed}`}>
        {tree.map((node) => (
          <GroupNode key={node.group.id} node={node} onNavigate={onClose} depth={0} />
        ))}
      </nav>
    </>
  );
}

function GroupNode({
  node,
  onNavigate,
  depth,
}: {
  node: GroupTreeNode;
  onNavigate: () => void;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const pathname = usePathname();

  return (
    <div className={styles.groupNode} style={{ paddingLeft: depth * 12 }}>
      <button
        type="button"
        className={styles.groupHead}
        onClick={() => setExpanded((value) => !value)}
      >
        <span>{expanded ? "▾" : "▸"}</span>
        {node.group.icon ? `${node.group.icon} ` : ""}
        {node.group.name}
      </button>
      {expanded && (
        <div className={styles.groupBody}>
          {node.pages.map((page) => {
            const href = `/planner/${node.group.slug}/${page.id}`;
            const isActive = pathname === href;
            return (
              <Link
                key={page.id}
                href={href}
                onClick={onNavigate}
                className={`${styles.pageLink} ${isActive ? styles.pageLinkActive : ""}`}
              >
                {page.icon ? `${page.icon} ` : ""}
                {page.title}
              </Link>
            );
          })}
          {node.children.map((child) => (
            <GroupNode key={child.group.id} node={child} onNavigate={onNavigate} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
