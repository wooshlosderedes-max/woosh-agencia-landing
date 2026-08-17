"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { es } from "date-fns/locale";
import type { DatabaseProperty, Item, Profile } from "@/lib/planner/types";
import { getSelectedOptions } from "@/lib/planner/property-format";
import { createItem } from "@/lib/planner/actions";
import { Button } from "./Button";
import { DayItemsPopover } from "./DayItemsPopover";
import styles from "./CalendarView.module.css";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MAX_CHIPS_PER_DAY = 3;

interface CalendarViewProps {
  items: Item[];
  properties: DatabaseProperty[];
  profiles: Profile[];
  isAdmin: boolean;
  colorByProperty?: DatabaseProperty;
  databaseId: string;
  groupId: string;
}

export function CalendarView({
  items,
  properties,
  profiles,
  isAdmin,
  colorByProperty,
  databaseId,
  groupId,
}: CalendarViewProps) {
  const router = useRouter();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [creating, setCreating] = useState<string | null>(null);

  const dateProperty = properties.find((p) => p.type === "date" && p.config.is_calendar_source);
  const colorProperty = colorByProperty ?? properties.find((p) => p.type === "status");

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, Item[]>();
    if (!dateProperty) return map;
    for (const item of items) {
      const value = item.properties[dateProperty.id];
      if (typeof value !== "string" || !value) continue;
      const list = map.get(value) ?? [];
      list.push(item);
      map.set(value, list);
    }
    return map;
  }, [items, dateProperty]);

  if (!dateProperty) {
    return (
      <p className={styles.more}>
        💡 Esta base de datos todavía no tiene una propiedad de Fecha marcada como fuente del
        Calendario — abrí el menú (⋯) de una columna de Fecha en la Tabla y elegí &quot;Usar como
        fecha del Calendario&quot;.
      </p>
    );
  }

  async function handleCreateOnDay(event: React.MouseEvent, dateKey: string) {
    event.stopPropagation();
    if (!dateProperty) return;
    setCreating(dateKey);
    try {
      const item = await createItem({
        database_id: databaseId,
        group_id: groupId,
        title: "Nueva tarea",
        properties: { [dateProperty.id]: dateKey },
      });
      router.push(`/planner/item/${item.id}`);
    } finally {
      setCreating(null);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.navBtn}
            onClick={() => setMonth((m) => subMonths(m, 1))}
            aria-label="Mes anterior"
          >
            ‹
          </button>
          <span className={styles.monthLabel}>{format(month, "MMMM yyyy", { locale: es })}</span>
          <button
            type="button"
            className={styles.navBtn}
            onClick={() => setMonth((m) => addMonths(m, 1))}
            aria-label="Mes siguiente"
          >
            ›
          </button>
        </div>
        <Button variant="small" onClick={() => setMonth(startOfMonth(new Date()))}>
          Hoy
        </Button>
      </div>

      <div className={styles.gridScroll}>
        <div className={styles.grid}>
          {WEEKDAYS.map((day) => (
            <div key={day} className={styles.weekday}>
              {day}
            </div>
          ))}
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dayItems = itemsByDate.get(key) ?? [];
            const visible = dayItems.slice(0, MAX_CHIPS_PER_DAY);
            const hiddenCount = dayItems.length - visible.length;
            const classNames = [
              styles.day,
              !isSameMonth(day, month) ? styles.outside : "",
              isToday(day) ? styles.today : "",
            ]
              .filter(Boolean)
              .join(" ");

            const openDay = () => dayItems.length > 0 && setSelectedDay(day);

            return (
              <div
                key={key}
                className={classNames}
                onClick={openDay}
                role={dayItems.length > 0 ? "button" : undefined}
                tabIndex={dayItems.length > 0 ? 0 : undefined}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openDay();
                  }
                }}
              >
                <div className={styles.dayHead}>
                  <span className={styles.dayNumber}>{format(day, "d")}</span>
                  {isAdmin && (
                    <button
                      type="button"
                      className={styles.dayAdd}
                      onClick={(event) => handleCreateOnDay(event, key)}
                      disabled={creating === key}
                      aria-label="Crear tarea en este día"
                    >
                      +
                    </button>
                  )}
                </div>
                <div className={styles.chips}>
                  {visible.map((item) => {
                    const options = colorProperty
                      ? getSelectedOptions(colorProperty, item.properties[colorProperty.id] ?? null)
                      : [];
                    const bg = options[0] ? `var(--${options[0].color})` : "var(--cream)";
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={styles.chip}
                        style={{ background: bg }}
                        onClick={(event) => {
                          event.stopPropagation();
                          router.push(`/planner/item/${item.id}`);
                        }}
                      >
                        {item.title}
                      </button>
                    );
                  })}
                  {hiddenCount > 0 && <span className={styles.more}>+{hiddenCount} más</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedDay && (
        <DayItemsPopover
          date={selectedDay}
          items={itemsByDate.get(format(selectedDay, "yyyy-MM-dd")) ?? []}
          properties={properties}
          profiles={profiles}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </div>
  );
}
