"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { DatabaseProperty, Item, Profile, PropertyValue as PropertyValueType } from "@/lib/planner/types";
import { reorderDatabaseProperties, updateItemProperty } from "@/lib/planner/actions";
import { formatPropertyText, getItemTintStyle } from "@/lib/planner/property-format";
import { PropertyValue } from "./PropertyValue";
import { PropertyMenu } from "./PropertyMenu";
import { AddPropertyPopover } from "./AddPropertyPopover";
import styles from "./TableView.module.css";

interface TableViewProps {
  items: Item[];
  properties: DatabaseProperty[];
  profiles: Profile[];
  isAdmin: boolean;
  colorByProperty?: DatabaseProperty;
  databaseId: string;
  groupId: string;
}

function DraggableHeader({
  property,
  isAdmin,
}: {
  property: DatabaseProperty;
  isAdmin: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: property.id,
    disabled: !isAdmin,
  });

  return (
    <th
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
    >
      <div className={styles.headerCell}>
        <span className={styles.headerDrag} {...attributes} {...listeners}>
          {property.name}
        </span>
        {isAdmin && <PropertyMenu property={property} />}
      </div>
    </th>
  );
}

export function TableView({
  items,
  properties,
  profiles,
  isAdmin,
  colorByProperty,
  databaseId,
  groupId,
}: TableViewProps) {
  const router = useRouter();
  const [prevItems, setPrevItems] = useState(items);
  const [rows, setRows] = useState(items);
  const [prevProps, setPrevProps] = useState(properties);
  const [order, setOrder] = useState(properties);

  if (items !== prevItems) {
    setPrevItems(items);
    setRows(items);
  }
  if (properties !== prevProps) {
    setPrevProps(properties);
    setOrder(properties);
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  async function handlePropertyChange(itemId: string, propertyId: string, value: PropertyValueType) {
    setRows((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, properties: { ...item.properties, [propertyId]: value } } : item
      )
    );
    await updateItemProperty(itemId, propertyId, value);
  }

  function handleHeaderDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setOrder((prev) => {
      const oldIndex = prev.findIndex((p) => p.id === active.id);
      const newIndex = prev.findIndex((p) => p.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      const next = arrayMove(prev, oldIndex, newIndex);
      void reorderDatabaseProperties(next.map((p) => p.id));
      return next;
    });
  }

  if (rows.length === 0) {
    return (
      <div className={styles.wrapper}>
        <p className={styles.empty}>💡 Todavía no hay ítems. Creá el primero arriba a la derecha.</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleHeaderDragEnd}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.titleHeader}>Título</th>
              <SortableContext items={order.map((p) => p.id)} strategy={horizontalListSortingStrategy}>
                {order.map((property) => (
                  <DraggableHeader key={property.id} property={property} isAdmin={isAdmin} />
                ))}
              </SortableContext>
              {isAdmin && (
                <th className={styles.addHeader}>
                  <AddPropertyPopover databaseId={databaseId} groupId={groupId} />
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id} style={getItemTintStyle(colorByProperty, item)}>
                <td>
                  <div className={styles.titleCell}>
                    <span
                      className={styles.titleLink}
                      onClick={() => router.push(`/planner/item/${item.id}`)}
                    >
                      {item.title}
                    </span>
                  </div>
                </td>
                {order.map((property) => (
                  <td key={property.id}>
                    {isAdmin ? (
                      <PropertyValue
                        property={property}
                        value={item.properties[property.id] ?? null}
                        profiles={profiles}
                        onChange={(value) => handlePropertyChange(item.id, property.id, value)}
                      />
                    ) : (
                      formatPropertyText(property, item.properties[property.id] ?? null, profiles) || "—"
                    )}
                  </td>
                ))}
                {isAdmin && <td />}
              </tr>
            ))}
          </tbody>
        </table>
      </DndContext>
    </div>
  );
}
