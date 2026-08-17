"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { DatabaseProperty, Item, Profile } from "@/lib/planner/types";
import { Window } from "./Window";
import { ItemPill } from "./ItemPill";
import styles from "./DayItemsPopover.module.css";

interface DayItemsPopoverProps {
  date: Date;
  items: Item[];
  properties: DatabaseProperty[];
  profiles: Profile[];
  onClose: () => void;
}

export function DayItemsPopover({ date, items, properties, profiles, onClose }: DayItemsPopoverProps) {
  const router = useRouter();

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.panel} onClick={(event) => event.stopPropagation()}>
        <Window
          title={format(date, "d 'de' MMMM", { locale: es })}
          action={
            <button type="button" onClick={onClose} aria-label="Cerrar">
              ✕
            </button>
          }
        >
          <div className={styles.list}>
            {items.map((item) => (
              <ItemPill
                key={item.id}
                item={item}
                properties={properties}
                profiles={profiles}
                onClick={() => router.push(`/planner/item/${item.id}`)}
              />
            ))}
          </div>
        </Window>
      </div>
    </div>
  );
}
