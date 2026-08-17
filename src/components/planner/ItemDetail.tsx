"use client";

import { useState, type FocusEvent } from "react";
import { useRouter } from "next/navigation";
import type {
  DatabaseProperty,
  Group,
  Item,
  Page,
  Profile,
  PropertyValue as PropertyValueType,
} from "@/lib/planner/types";
import { deleteItem, updateItem, updateItemContent, updateItemProperty } from "@/lib/planner/actions";
import { formatPropertyText } from "@/lib/planner/property-format";
import { Button } from "./Button";
import { PropertyValue } from "./PropertyValue";
import { PropertyMenu } from "./PropertyMenu";
import { AddPropertyPopover } from "./AddPropertyPopover";
import { ItemEditor } from "./ItemEditor";
import { Breadcrumb } from "./Breadcrumb";
import styles from "./ItemDetail.module.css";

interface ItemDetailProps {
  item: Item;
  properties: DatabaseProperty[];
  profiles: Profile[];
  backHref: string;
  isAdmin: boolean;
  breadcrumbGroups: Group[];
  breadcrumbPages: Page[];
}

export function ItemDetail({
  item,
  properties,
  profiles,
  backHref,
  isAdmin,
  breadcrumbGroups,
  breadcrumbPages,
}: ItemDetailProps) {
  const router = useRouter();
  const [title, setTitle] = useState(item.title);
  const [deleting, setDeleting] = useState(false);

  function handleTitleBlur(event: FocusEvent<HTMLInputElement>) {
    if (!isAdmin) return;
    const value = event.target.value.trim();
    if (value && value !== item.title) {
      void updateItem(item.id, { title: value });
    }
  }

  async function handleDelete() {
    if (!window.confirm(`¿Borrar "${item.title}"? Esta acción no se puede deshacer.`)) return;
    setDeleting(true);
    await deleteItem(item.id);
    router.push(backHref);
  }

  async function handlePropertyChange(propertyId: string, value: PropertyValueType) {
    await updateItemProperty(item.id, propertyId, value);
  }

  return (
    <div className={styles.page}>
      <Breadcrumb groups={breadcrumbGroups} pages={breadcrumbPages} itemTitle={item.title} />

      <div className={styles.topBar}>
        <Button variant="ghost" onClick={() => router.push(backHref)}>
          ← Volver
        </Button>
        {isAdmin && (
          <button type="button" className={styles.deleteBtn} onClick={handleDelete} disabled={deleting}>
            {deleting ? "Borrando…" : "Borrar ítem"}
          </button>
        )}
      </div>

      <input
        className={styles.titleInput}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={handleTitleBlur}
        readOnly={!isAdmin}
      />

      <div className={styles.propsList}>
        {properties.map((property) => (
          <div key={property.id} className={styles.propRow}>
            <div className={styles.propName}>
              <span>{property.name}</span>
              {isAdmin && <PropertyMenu property={property} />}
            </div>
            <div className={styles.propValue}>
              {isAdmin ? (
                <PropertyValue
                  property={property}
                  value={item.properties[property.id] ?? null}
                  profiles={profiles}
                  onChange={(value) => handlePropertyChange(property.id, value)}
                />
              ) : (
                <span>{formatPropertyText(property, item.properties[property.id] ?? null, profiles) || "—"}</span>
              )}
            </div>
          </div>
        ))}
        {isAdmin && (
          <AddPropertyPopover
            databaseId={item.database_id}
            groupId={item.group_id}
            trigger={<span>+ Agregar propiedad</span>}
          />
        )}
      </div>

      <div className={styles.divider} />

      <ItemEditor
        initialContent={item.content}
        onSave={(content) => updateItemContent(item.id, content)}
        editable={isAdmin}
      />
    </div>
  );
}
