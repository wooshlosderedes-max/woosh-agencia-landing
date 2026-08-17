import type { CSSProperties } from "react";
import type { DatabaseProperty, Item, Profile } from "@/lib/planner/types";
import { formatPropertyText, getSelectedOptions } from "@/lib/planner/property-format";
import { Pill } from "./Pill";
import styles from "./ItemPill.module.css";

interface ItemPillProps {
  item: Item;
  properties: DatabaseProperty[];
  profiles: Profile[];
  onClick?: () => void;
  style?: CSSProperties;
}

export function ItemPill({ item, properties, profiles, onClick, style }: ItemPillProps) {
  const isTagType = (t: DatabaseProperty["type"]) =>
    t === "select" || t === "multi_select" || t === "status";
  const tagProperties = properties.filter((p) => isTagType(p.type));
  const metaProperties = properties.filter((p) => !isTagType(p.type));

  return (
    <div
      className={styles.pill}
      style={style}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <p className={styles.title}>{item.title}</p>

      {tagProperties.length > 0 && (
        <div className={styles.tags}>
          {tagProperties.flatMap((property) =>
            getSelectedOptions(property, item.properties[property.id] ?? null).map((option) => (
              <Pill key={`${property.id}-${option.id}`} color={option.color}>
                {option.label}
              </Pill>
            ))
          )}
        </div>
      )}

      {metaProperties.length > 0 && (
        <div className={styles.meta}>
          {metaProperties.map((property) => {
            const text = formatPropertyText(property, item.properties[property.id] ?? null, profiles);
            if (!text) return null;
            return <span key={property.id}>{text}</span>;
          })}
        </div>
      )}
    </div>
  );
}
