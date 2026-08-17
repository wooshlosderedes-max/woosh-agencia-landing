"use client";

import { useRouter } from "next/navigation";
import { OPTION_BASED_TYPES, type DatabaseProperty, type Page } from "@/lib/planner/types";
import { updatePage } from "@/lib/planner/actions";
import styles from "./ColorByControl.module.css";

interface ColorByControlProps {
  page: Page;
  properties: DatabaseProperty[];
}

export function ColorByControl({ page, properties }: ColorByControlProps) {
  const router = useRouter();
  const options = properties.filter((property) => OPTION_BASED_TYPES.includes(property.type));

  if (options.length === 0) return null;

  async function handleChange(propertyId: string) {
    await updatePage(page.id, { color_by_property_id: propertyId || null });
    router.refresh();
  }

  return (
    <label className={styles.control}>
      🎨 Colorear por
      <select
        className={styles.select}
        value={page.color_by_property_id ?? ""}
        onChange={(event) => handleChange(event.target.value)}
      >
        <option value="">—</option>
        {options.map((property) => (
          <option key={property.id} value={property.id}>
            {property.name}
          </option>
        ))}
      </select>
    </label>
  );
}
