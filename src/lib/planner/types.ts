export type Role = "admin" | "cliente";

export interface Profile {
  id: string;
  full_name: string | null;
  role: Role;
  group_id: string | null;
}

export interface Group {
  id: string;
  parent_group_id: string | null;
  name: string;
  slug: string;
  icon: string | null;
  icon_url: string | null;
}

export type PageType = "page" | "database" | "board";

// Documento de bloques del editor (BlockNote). Se persiste tal cual en `content`.
export type PlannerBlock = Record<string, unknown>;

// Documento del tablero (React Flow). Se tipa liviano acá para no acoplar
// este archivo a @xyflow/react — BoardView.tsx castea al tipo real de la libería.
export interface StickyNoteData {
  text: string;
  color: PillColor;
  [key: string]: unknown;
}

export interface BoardNode {
  id: string;
  type: "stickyNote";
  position: { x: number; y: number };
  data: StickyNoteData;
}

export interface BoardEdge {
  id: string;
  source: string;
  target: string;
  // Cada nota tiene 4 handles (arriba/derecha/abajo/izquierda), todos type="source"
  // (necesario para permitir conectar desde cualquier lado en modo mapa conceptual).
  // Sin esto, React Flow no puede resolver a qué handle atar el borde cuando hay
  // más de uno del mismo tipo en el nodo.
  sourceHandle?: string | null;
  targetHandle?: string | null;
}

export interface BoardData {
  nodes: BoardNode[];
  edges: BoardEdge[];
}

export interface Page {
  id: string;
  group_id: string;
  parent_page_id: string | null;
  type: PageType;
  title: string;
  icon: string | null;
  icon_url: string | null;
  content: PlannerBlock[];
  board_data: BoardData;
  color_by_property_id: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

export type PropertyType =
  | "text"
  | "long_text"
  | "select"
  | "multi_select"
  | "date"
  | "checkbox"
  | "number"
  | "url"
  | "drive"
  | "status"
  | "person";

export const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: "text", label: "Texto corto" },
  { value: "long_text", label: "Texto largo" },
  { value: "select", label: "Selector" },
  { value: "multi_select", label: "Selección múltiple" },
  { value: "status", label: "Estado" },
  { value: "date", label: "Fecha" },
  { value: "checkbox", label: "Casillero" },
  { value: "number", label: "Número" },
  { value: "url", label: "URL" },
  { value: "drive", label: "Drive" },
  { value: "person", label: "Responsable" },
];

// select/status comparten el mismo editor de opciones con color.
export const OPTION_BASED_TYPES: PropertyType[] = ["select", "multi_select", "status"];

// Mismas claves que components/planner/colors.module.css.
export const PILL_COLORS = [
  "yellow",
  "cyan",
  "pink",
  "green",
  "orange",
  "blue",
  "cream",
] as const;

export type PillColor = (typeof PILL_COLORS)[number];

export interface PropertyOption {
  id: string;
  label: string;
  color: PillColor;
}

export type DriveAutoSubfolders = "none" | "weekly" | "monthly";

export interface PropertyConfig {
  options?: PropertyOption[]; // select / multi_select / status
  is_calendar_source?: boolean; // date
  folder_name?: string; // drive
  folder_link?: string; // drive
  auto_subfolders?: DriveAutoSubfolders; // drive
}

export interface DatabaseProperty {
  id: string;
  database_id: string;
  group_id: string;
  name: string;
  type: PropertyType;
  config: PropertyConfig;
  position: number;
}

export type PropertyValue = string | string[] | number | boolean | null;

export interface Item {
  id: string;
  database_id: string;
  group_id: string;
  title: string;
  properties: Record<string, PropertyValue>;
  content: PlannerBlock[];
  position: number;
  created_at: string;
  updated_at: string;
}

export type ItemInput = Partial<Omit<Item, "id" | "created_at" | "updated_at">> & {
  database_id: string;
  group_id: string;
  title: string;
};

export type PlannerViewMode = "table" | "kanban" | "calendar";
