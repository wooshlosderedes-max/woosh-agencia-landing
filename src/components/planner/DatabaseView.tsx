"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DatabaseProperty, Group, Item, Page, PlannerViewMode, Profile } from "@/lib/planner/types";
import { createItem } from "@/lib/planner/actions";
import { ViewSwitcher } from "./ViewSwitcher";
import { TableView } from "./TableView";
import { KanbanView } from "./KanbanView";
import { CalendarView } from "./CalendarView";
import { ColorByControl } from "./ColorByControl";
import { Button } from "./Button";
import { Breadcrumb } from "./Breadcrumb";
import { IconPicker } from "./IconPicker";
import styles from "./DatabaseView.module.css";

interface DatabaseViewProps {
  page: Page;
  items: Item[];
  properties: DatabaseProperty[];
  profiles: Profile[];
  isAdmin: boolean;
  breadcrumbGroups: Group[];
  breadcrumbPages: Page[];
}

export function DatabaseView({
  page,
  items,
  properties,
  profiles,
  isAdmin,
  breadcrumbGroups,
  breadcrumbPages,
}: DatabaseViewProps) {
  const router = useRouter();
  const [view, setView] = useState<PlannerViewMode>("table");
  const [creating, setCreating] = useState(false);

  const colorByProperty = properties.find((p) => p.id === page.color_by_property_id);

  async function handleCreate() {
    setCreating(true);
    try {
      const item = await createItem({
        database_id: page.id,
        group_id: page.group_id,
        title: "Nuevo ítem",
      });
      router.push(`/planner/item/${item.id}`);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className={styles.page}>
      <Breadcrumb groups={breadcrumbGroups} pages={breadcrumbPages} />

      <div className={styles.toolbar}>
        <div className={styles.titleRow}>
          <IconPicker
            icon={page.icon}
            iconUrl={page.icon_url}
            entity={{ kind: "page", id: page.id }}
            editable={isAdmin}
          />
          <h1 className={styles.heading}>{page.title}</h1>
        </div>
        <div className={styles.actions}>
          <ViewSwitcher value={view} onChange={setView} />
          {isAdmin && <ColorByControl page={page} properties={properties} />}
          {isAdmin && (
            <Button variant="primary" onClick={handleCreate} disabled={creating}>
              {creating ? "Creando…" : "+ Nuevo ítem"}
            </Button>
          )}
        </div>
      </div>

      {view === "table" && (
        <TableView
          items={items}
          properties={properties}
          profiles={profiles}
          isAdmin={isAdmin}
          colorByProperty={colorByProperty}
          databaseId={page.id}
          groupId={page.group_id}
        />
      )}
      {view === "kanban" && (
        <KanbanView
          items={items}
          properties={properties}
          profiles={profiles}
          isAdmin={isAdmin}
          colorByProperty={colorByProperty}
          databaseId={page.id}
          groupId={page.group_id}
        />
      )}
      {view === "calendar" && (
        <CalendarView
          items={items}
          properties={properties}
          profiles={profiles}
          isAdmin={isAdmin}
          colorByProperty={colorByProperty}
          databaseId={page.id}
          groupId={page.group_id}
        />
      )}
    </div>
  );
}
