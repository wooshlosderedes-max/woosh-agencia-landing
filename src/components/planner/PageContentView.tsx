"use client";

import Link from "next/link";
import type { Group, Page } from "@/lib/planner/types";
import { updatePageContent } from "@/lib/planner/actions";
import { ItemEditor } from "./ItemEditor";
import { CreatePageButtons } from "./CreatePageButtons";
import { Breadcrumb } from "./Breadcrumb";
import { IconPicker } from "./IconPicker";
import styles from "./PageContentView.module.css";

interface PageContentViewProps {
  page: Page;
  childPages: Page[];
  groupSlug: string;
  isAdmin: boolean;
  breadcrumbGroups: Group[];
  breadcrumbPages: Page[];
}

export function PageContentView({
  page,
  childPages,
  groupSlug,
  isAdmin,
  breadcrumbGroups,
  breadcrumbPages,
}: PageContentViewProps) {
  return (
    <div className={styles.page}>
      <Breadcrumb groups={breadcrumbGroups} pages={breadcrumbPages} />

      <div className={styles.headRow}>
        <IconPicker
          icon={page.icon}
          iconUrl={page.icon_url}
          entity={{ kind: "page", id: page.id }}
          editable={isAdmin}
        />
        <h1 className={styles.heading}>{page.title}</h1>
      </div>

      <ItemEditor
        initialContent={page.content}
        onSave={(content) => updatePageContent(page.id, content)}
        editable={isAdmin}
      />

      {childPages.length > 0 && (
        <div className={styles.children}>
          {childPages.map((child) => (
            <Link key={child.id} href={`/planner/${groupSlug}/${child.id}`} className={styles.childLink}>
              {child.icon ? `${child.icon} ` : ""}
              {child.title}
            </Link>
          ))}
        </div>
      )}

      {isAdmin && (
        <CreatePageButtons groupId={page.group_id} parentPageId={page.id} groupSlug={groupSlug} />
      )}
    </div>
  );
}
