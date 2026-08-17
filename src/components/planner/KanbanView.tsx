"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { DatabaseProperty, Item, Profile } from "@/lib/planner/types";
import { moveItemInKanban } from "@/lib/planner/actions";
import { getItemTintStyle } from "@/lib/planner/property-format";
import { ItemPill } from "./ItemPill";
import { AddPropertyPopover } from "./AddPropertyPopover";
import styles from "./KanbanView.module.css";

interface KanbanViewProps {
  items: Item[];
  properties: DatabaseProperty[];
  profiles: Profile[];
  isAdmin: boolean;
  colorByProperty?: DatabaseProperty;
  databaseId: string;
  groupId: string;
}

type Groups = Record<string, Item[]>;

const UNSET = "__sin_valor__";

function groupByOption(items: Item[], propertyId: string, optionIds: string[]): Groups {
  const groups: Groups = Object.fromEntries([...optionIds, UNSET].map((id) => [id, []]));
  for (const item of [...items].sort((a, b) => a.position - b.position)) {
    const value = item.properties[propertyId];
    const key = typeof value === "string" && groups[value] ? value : UNSET;
    groups[key].push(item);
  }
  return groups;
}

function findContainer(id: string, groups: Groups): string | undefined {
  if (id in groups) return id;
  return Object.keys(groups).find((key) => groups[key].some((item) => item.id === id));
}

function SortableCard({
  item,
  properties,
  profiles,
  isAdmin,
  colorByProperty,
}: {
  item: Item;
  properties: DatabaseProperty[];
  profiles: Profile[];
  isAdmin: boolean;
  colorByProperty?: DatabaseProperty;
}) {
  const router = useRouter();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled: !isAdmin,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={isDragging ? styles.dragging : undefined}
      {...attributes}
      {...listeners}
    >
      <ItemPill
        item={item}
        properties={properties}
        profiles={profiles}
        onClick={() => router.push(`/planner/item/${item.id}`)}
        style={getItemTintStyle(colorByProperty, item)}
      />
    </div>
  );
}

function Column({
  id,
  label,
  items,
  properties,
  profiles,
  isAdmin,
  colorByProperty,
}: {
  id: string;
  label: string;
  items: Item[];
  properties: DatabaseProperty[];
  profiles: Profile[];
  isAdmin: boolean;
  colorByProperty?: DatabaseProperty;
}) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div className={styles.column}>
      <div className={styles.columnHead}>
        <span>{label}</span>
        <span className={styles.count}>{items.length}</span>
      </div>
      <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className={styles.columnBody}>
          {items.map((item) => (
            <SortableCard
              key={item.id}
              item={item}
              properties={properties}
              profiles={profiles}
              isAdmin={isAdmin}
              colorByProperty={colorByProperty}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

export function KanbanView({
  items,
  properties,
  profiles,
  isAdmin,
  colorByProperty,
  databaseId,
  groupId,
}: KanbanViewProps) {
  const groupByProperty = properties.find((p) => p.type === "status");
  const groupByPropertyId = groupByProperty?.id ?? null;
  const optionIds = (groupByProperty?.config.options ?? []).map((o) => o.id);
  const optionLabel = (id: string) =>
    id === UNSET ? "Sin definir" : groupByProperty?.config.options?.find((o) => o.id === id)?.label ?? id;

  const [prevItems, setPrevItems] = useState(items);
  const [groups, setGroups] = useState<Groups>(() => groupByOption(items, groupByPropertyId ?? "", optionIds));
  const [activeItem, setActiveItem] = useState<Item | null>(null);

  if (items !== prevItems) {
    setPrevItems(items);
    setGroups(groupByOption(items, groupByPropertyId ?? "", optionIds));
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  if (!groupByProperty) {
    return (
      <div className={styles.empty}>
        <p>💡 Esta base de datos todavía no tiene una propiedad tipo Estado.</p>
        {isAdmin && (
          <AddPropertyPopover
            databaseId={databaseId}
            groupId={groupId}
            defaultType="status"
            trigger={<span>+ Agregar Estado</span>}
          />
        )}
      </div>
    );
  }

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    const container = findContainer(id, groups);
    if (!container) return;
    setActiveItem(groups[container].find((item) => item.id === id) ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveItem(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    const sourceKey = findContainer(activeId, groups);
    const destKey = findContainer(overId, groups);
    if (!sourceKey || !destKey) return;
    if (sourceKey === destKey && activeId === overId) return;

    setGroups((prev) => {
      const sourceItems = [...prev[sourceKey]];
      const activeIndex = sourceItems.findIndex((item) => item.id === activeId);
      if (activeIndex === -1) return prev;
      const [moved] = sourceItems.splice(activeIndex, 1);

      const destItems = sourceKey === destKey ? sourceItems : [...prev[destKey]];
      let destIndex = destItems.findIndex((item) => item.id === overId);
      if (destIndex === -1) destIndex = destItems.length;
      destItems.splice(destIndex, 0, moved);

      const optionId = destKey === UNSET ? "" : destKey;
      void moveItemInKanban(activeId, groupByPropertyId as string, optionId, destIndex);

      return { ...prev, [sourceKey]: sourceItems, [destKey]: destItems };
    });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.board}>
        {[...optionIds, UNSET].map((id) => (
          <Column
            key={id}
            id={id}
            label={optionLabel(id)}
            items={groups[id] ?? []}
            properties={properties}
            profiles={profiles}
            isAdmin={isAdmin}
            colorByProperty={colorByProperty}
          />
        ))}
      </div>
      <DragOverlay>
        {activeItem ? (
          <ItemPill
            item={activeItem}
            properties={properties}
            profiles={profiles}
            style={getItemTintStyle(colorByProperty, activeItem)}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
