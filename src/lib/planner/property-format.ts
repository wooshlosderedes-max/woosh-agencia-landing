import type { CSSProperties } from "react";
import type { DatabaseProperty, Item, Profile, PropertyOption, PropertyValue } from "./types";

// Un string "yyyy-mm-dd" parseado con `new Date(value)` se interpreta como UTC
// medianoche, que en huso horario negativo (AR) cae un día antes al formatear
// en local — se arma la fecha en local para evitarlo.
export function formatDateEs(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
  });
}

export function formatPropertyText(
  property: DatabaseProperty,
  value: PropertyValue,
  profiles: Profile[]
): string {
  switch (property.type) {
    case "text":
    case "long_text":
    case "url":
    case "drive":
      return typeof value === "string" ? value : "";
    case "number":
      return typeof value === "number" ? String(value) : "";
    case "checkbox":
      return value ? "Sí" : "No";
    case "date":
      return typeof value === "string" && value ? formatDateEs(value) : "";
    case "select":
    case "status": {
      const option = property.config.options?.find((o) => o.id === value);
      return option?.label ?? "";
    }
    case "multi_select": {
      const ids = Array.isArray(value) ? value : [];
      return ids
        .map((id) => property.config.options?.find((o) => o.id === id)?.label)
        .filter(Boolean)
        .join(", ");
    }
    case "person": {
      const profile = profiles.find((p) => p.id === value);
      return profile?.full_name ?? "";
    }
    default:
      return "";
  }
}

export function getSelectedOptions(property: DatabaseProperty, value: PropertyValue): PropertyOption[] {
  if ((property.type === "select" || property.type === "status") && typeof value === "string") {
    const option = property.config.options?.find((o) => o.id === value);
    return option ? [option] : [];
  }
  if (property.type === "multi_select" && Array.isArray(value)) {
    return (property.config.options ?? []).filter((option) => value.includes(option.id));
  }
  return [];
}

// Tinte suave de fondo para filas de Tabla / tarjetas de Kanban cuando la
// base de datos tiene "Colorear por" configurado (pages.color_by_property_id).
export function getItemTintStyle(
  colorByProperty: DatabaseProperty | undefined,
  item: Item
): CSSProperties {
  if (!colorByProperty) return {};
  const value = item.properties[colorByProperty.id] ?? null;
  const option = getSelectedOptions(colorByProperty, value)[0];
  if (!option || option.color === "cream") return {};
  return { backgroundColor: `color-mix(in srgb, var(--${option.color}) 16%, var(--warm-white))` };
}
