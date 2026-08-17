"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getMockCurrentProfile } from "./mock-session";
import {
  MOCK_DATABASE_PROPERTIES,
  MOCK_GROUPS,
  MOCK_ITEMS,
  MOCK_PAGES,
  MOCK_PROFILES,
} from "./mock-data";
import type {
  DatabaseProperty,
  Group,
  Item,
  ItemInput,
  Page,
  PlannerBlock,
  Profile,
  PropertyType,
  PropertyValue,
} from "./types";

// Estado mock mutable en memoria — solo mientras no hay Supabase configurado
// (isSupabaseConfigured() en false). No persiste en producción.
const mockGroups: Group[] = MOCK_GROUPS.map((group) => ({ ...group }));
const mockPages: Page[] = MOCK_PAGES.map((page) => ({ ...page }));
const mockProperties: DatabaseProperty[] = MOCK_DATABASE_PROPERTIES.map((property) => ({
  ...property,
  config: { ...property.config, options: property.config.options?.map((o) => ({ ...o })) },
}));
const mockItems: Item[] = MOCK_ITEMS.map((item) => ({ ...item, properties: { ...item.properties } }));

function descendantGroupIds(groups: Group[], rootId: string): Set<string> {
  const ids = new Set<string>([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const group of groups) {
      if (group.parent_group_id && ids.has(group.parent_group_id) && !ids.has(group.id)) {
        ids.add(group.id);
        changed = true;
      }
    }
  }
  return ids;
}

// Mismo criterio que la policy RLS `group_is_accessible` — se aplica acá para
// que getPage/getItem/getGroupBySlug en modo mock no filtren datos de otro
// grupo aunque se navegue directo por URL (el switcher de roles debe simular
// el aislamiento real entre clientes, no solo el listado).
async function isGroupAccessibleMock(groupId: string): Promise<boolean> {
  const profile = await getMockCurrentProfile();
  if (profile.role === "admin") return true;
  if (!profile.group_id) return false;
  return descendantGroupIds(mockGroups, profile.group_id).has(groupId);
}

// Mismo criterio que la policy RLS "*_admin_write" — se aplica en las
// mutaciones en modo mock para que el switcher de roles simule también que
// un perfil cliente no puede crear/editar/borrar, no solo que no lo ve en la UI.
async function assertAdminMock(): Promise<void> {
  const profile = await getMockCurrentProfile();
  if (profile.role !== "admin") {
    throw new Error("Solo un admin puede hacer este cambio.");
  }
}

// ---------------------------------------------------------------------------
// Perfil / sesión
// ---------------------------------------------------------------------------
export async function getCurrentProfile(): Promise<Profile | null> {
  if (!isSupabaseConfigured()) {
    return getMockCurrentProfile();
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function getAllProfiles(): Promise<Profile[]> {
  if (!isSupabaseConfigured()) {
    return MOCK_PROFILES;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*");
  if (error) throw error;
  return data as Profile[];
}

// ---------------------------------------------------------------------------
// Grupos
// ---------------------------------------------------------------------------
export async function getAccessibleGroups(): Promise<Group[]> {
  const profile = await getCurrentProfile();
  if (!isSupabaseConfigured()) {
    if (!profile || profile.role === "admin") return mockGroups;
    if (!profile.group_id) return [];
    const accessible = descendantGroupIds(mockGroups, profile.group_id);
    return mockGroups.filter((group) => accessible.has(group.id));
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("groups").select("*").order("name");
  if (error) throw error; // RLS ya filtra según el rol/grupo del usuario
  return data as Group[];
}

export async function getGroupBySlug(slug: string): Promise<Group | null> {
  if (!isSupabaseConfigured()) {
    const group = mockGroups.find((g) => g.slug === slug);
    if (!group) return null;
    return (await isGroupAccessibleMock(group.id)) ? group : null;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("groups").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data as Group | null;
}

export async function getChildGroups(groupId: string): Promise<Group[]> {
  const groups = await getAccessibleGroups();
  return groups.filter((group) => group.parent_group_id === groupId);
}

export async function getGroupBreadcrumb(groupId: string): Promise<Group[]> {
  const groups = await getAccessibleGroups();
  const byId = new Map(groups.map((group) => [group.id, group]));
  const trail: Group[] = [];
  let current = byId.get(groupId);
  while (current) {
    trail.unshift(current);
    current = current.parent_group_id ? byId.get(current.parent_group_id) : undefined;
  }
  return trail;
}

export async function createGroup(input: {
  name: string;
  slug: string;
  parent_group_id: string | null;
}): Promise<Group> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const group: Group = {
      id: `mock-group-${Date.now()}`,
      name: input.name,
      slug: input.slug,
      parent_group_id: input.parent_group_id,
      icon: null,
      icon_url: null,
    };
    mockGroups.push(group);
    revalidatePath("/planner", "layout");
    return group;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("groups").insert(input).select().single();
  if (error) throw error;
  revalidatePath("/planner", "layout");
  return data as Group;
}

export async function updateGroup(
  id: string,
  patch: Partial<Omit<Group, "id">>
): Promise<Group> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const group = mockGroups.find((g) => g.id === id);
    if (!group) throw new Error(`Grupo no encontrado: ${id}`);
    Object.assign(group, patch);
    revalidatePath("/planner", "layout");
    return group;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("groups").update(patch).eq("id", id).select().single();
  if (error) throw error;
  revalidatePath("/planner", "layout");
  return data as Group;
}

export interface GroupTreeNode {
  group: Group;
  children: GroupTreeNode[];
  pages: Page[];
}

export async function getGroupTree(): Promise<GroupTreeNode[]> {
  const groups = await getAccessibleGroups();
  const groupIds = new Set(groups.map((group) => group.id));
  const isRoot = (group: Group) => !group.parent_group_id || !groupIds.has(group.parent_group_id);

  const pagesByGroup = new Map<string, Page[]>();
  for (const group of groups) {
    pagesByGroup.set(group.id, await getPages(group.id, null));
  }

  const byParent = new Map<string, Group[]>();
  for (const group of groups) {
    if (isRoot(group)) continue;
    const key = group.parent_group_id as string;
    byParent.set(key, [...(byParent.get(key) ?? []), group]);
  }

  function build(list: Group[]): GroupTreeNode[] {
    return list.map((group) => ({
      group,
      children: build(byParent.get(group.id) ?? []),
      pages: pagesByGroup.get(group.id) ?? [],
    }));
  }

  return build(groups.filter(isRoot));
}

// ---------------------------------------------------------------------------
// Páginas
// ---------------------------------------------------------------------------
export async function getPages(groupId: string, parentPageId: string | null = null): Promise<Page[]> {
  if (!isSupabaseConfigured()) {
    return mockPages
      .filter((page) => page.group_id === groupId && page.parent_page_id === parentPageId)
      .sort((a, b) => a.position - b.position);
  }
  const supabase = await createClient();
  const base = supabase.from("pages").select("*").eq("group_id", groupId);
  const { data, error } = parentPageId
    ? await base.eq("parent_page_id", parentPageId).order("position")
    : await base.is("parent_page_id", null).order("position");
  if (error) throw error;
  return data as Page[];
}

export async function getPage(pageId: string): Promise<Page | null> {
  if (!isSupabaseConfigured()) {
    const page = mockPages.find((p) => p.id === pageId);
    if (!page) return null;
    return (await isGroupAccessibleMock(page.group_id)) ? page : null;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("pages").select("*").eq("id", pageId).maybeSingle();
  if (error) throw error;
  return data as Page | null;
}

export async function getPageBreadcrumb(pageId: string): Promise<Page[]> {
  const trail: Page[] = [];
  let current = await getPage(pageId);
  while (current) {
    trail.unshift(current);
    current = current.parent_page_id ? await getPage(current.parent_page_id) : null;
  }
  return trail;
}

export async function createPage(input: {
  group_id: string;
  parent_page_id: string | null;
  type: "page" | "database" | "board";
  title: string;
  icon?: string | null;
}): Promise<Page> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const now = new Date().toISOString();
    const page: Page = {
      id: `mock-page-${Date.now()}`,
      group_id: input.group_id,
      parent_page_id: input.parent_page_id,
      type: input.type,
      title: input.title,
      icon: input.icon ?? null,
      icon_url: null,
      content: [],
      board_data: { nodes: [], edges: [] },
      color_by_property_id: null,
      position: mockPages.filter((page) => page.group_id === input.group_id).length,
      created_at: now,
      updated_at: now,
    };
    mockPages.push(page);
    revalidatePath("/planner", "layout");
    return page;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("pages").insert(input).select().single();
  if (error) throw error;
  revalidatePath("/planner", "layout");
  return data as Page;
}

export async function updatePage(
  id: string,
  patch: Partial<Omit<Page, "id" | "created_at" | "updated_at">>
): Promise<Page> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const page = mockPages.find((p) => p.id === id);
    if (!page) throw new Error(`Página no encontrada: ${id}`);
    Object.assign(page, patch, { updated_at: new Date().toISOString() });
    revalidatePath("/planner", "layout");
    return page;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("pages").update(patch).eq("id", id).select().single();
  if (error) throw error;
  revalidatePath("/planner", "layout");
  return data as Page;
}

export async function updatePageContent(id: string, content: PlannerBlock[]): Promise<void> {
  await updatePage(id, { content });
}

// ---------------------------------------------------------------------------
// Propiedades de base de datos
// ---------------------------------------------------------------------------
export async function getDatabaseProperties(databaseId: string): Promise<DatabaseProperty[]> {
  if (!isSupabaseConfigured()) {
    return mockProperties
      .filter((property) => property.database_id === databaseId)
      .sort((a, b) => a.position - b.position);
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("database_properties")
    .select("*")
    .eq("database_id", databaseId)
    .order("position");
  if (error) throw error;
  return data as DatabaseProperty[];
}

export async function createDatabaseProperty(input: {
  database_id: string;
  group_id: string;
  name: string;
  type: PropertyType;
  config?: DatabaseProperty["config"];
}): Promise<DatabaseProperty> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const property: DatabaseProperty = {
      id: `mock-prop-${Date.now()}`,
      database_id: input.database_id,
      group_id: input.group_id,
      name: input.name,
      type: input.type,
      config: input.config ?? {},
      position: mockProperties.filter((p) => p.database_id === input.database_id).length,
    };
    mockProperties.push(property);
    revalidatePath("/planner", "layout");
    return property;
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("database_properties")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  revalidatePath("/planner", "layout");
  return data as DatabaseProperty;
}

export async function updateDatabaseProperty(
  id: string,
  patch: Partial<Omit<DatabaseProperty, "id">>
): Promise<DatabaseProperty> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const property = mockProperties.find((p) => p.id === id);
    if (!property) throw new Error(`Propiedad no encontrada: ${id}`);
    Object.assign(property, patch);
    revalidatePath("/planner", "layout");
    return property;
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("database_properties")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  revalidatePath("/planner", "layout");
  return data as DatabaseProperty;
}

export async function deleteDatabaseProperty(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const index = mockProperties.findIndex((p) => p.id === id);
    if (index !== -1) mockProperties.splice(index, 1);
    for (const item of mockItems) delete item.properties[id];
    revalidatePath("/planner", "layout");
    return;
  }
  const supabase = await createClient();
  const { error } = await supabase.from("database_properties").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/planner", "layout");
}

// `orderedIds` = todos los ids de propiedades de la base de datos, en el
// orden final deseado — se persiste como `position` = índice en el array.
export async function reorderDatabaseProperties(orderedIds: string[]): Promise<void> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    orderedIds.forEach((id, index) => {
      const property = mockProperties.find((p) => p.id === id);
      if (property) property.position = index;
    });
    revalidatePath("/planner", "layout");
    return;
  }
  const supabase = await createClient();
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("database_properties").update({ position: index }).eq("id", id)
    )
  );
  revalidatePath("/planner", "layout");
}

// ---------------------------------------------------------------------------
// Ítems
// ---------------------------------------------------------------------------
export async function getItems(databaseId: string): Promise<Item[]> {
  if (!isSupabaseConfigured()) {
    return mockItems
      .filter((item) => item.database_id === databaseId)
      .sort((a, b) => a.position - b.position);
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("database_id", databaseId)
    .order("position");
  if (error) throw error;
  return data as Item[];
}

export async function getItem(id: string): Promise<Item | null> {
  if (!isSupabaseConfigured()) {
    const item = mockItems.find((i) => i.id === id);
    if (!item) return null;
    return (await isGroupAccessibleMock(item.group_id)) ? item : null;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Item | null;
}

export async function createItem(input: ItemInput): Promise<Item> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const now = new Date().toISOString();
    const item: Item = {
      id: `mock-item-${Date.now()}`,
      database_id: input.database_id,
      group_id: input.group_id,
      title: input.title,
      properties: input.properties ?? {},
      content: input.content ?? [],
      position: input.position ?? mockItems.filter((i) => i.database_id === input.database_id).length,
      created_at: now,
      updated_at: now,
    };
    mockItems.push(item);
    revalidatePath("/planner", "layout");
    return item;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").insert(input).select().single();
  if (error) throw error;
  revalidatePath("/planner", "layout");
  return data as Item;
}

export async function updateItem(
  id: string,
  patch: Partial<Omit<Item, "id" | "created_at" | "updated_at">>
): Promise<Item> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const item = mockItems.find((i) => i.id === id);
    if (!item) throw new Error(`Ítem no encontrado: ${id}`);
    if (patch.properties) {
      const { properties, ...rest } = patch;
      item.properties = { ...item.properties, ...properties };
      Object.assign(item, rest);
    } else {
      Object.assign(item, patch);
    }
    item.updated_at = new Date().toISOString();
    revalidatePath("/planner", "layout");
    return item;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").update(patch).eq("id", id).select().single();
  if (error) throw error;
  revalidatePath("/planner", "layout");
  return data as Item;
}

export async function updateItemProperty(
  id: string,
  propertyId: string,
  value: PropertyValue
): Promise<void> {
  const item = await getItem(id);
  if (!item) throw new Error(`Ítem no encontrado: ${id}`);
  await updateItem(id, { properties: { ...item.properties, [propertyId]: value } });
}

export async function updateItemContent(id: string, content: PlannerBlock[]): Promise<void> {
  await updateItem(id, { content });
}

export async function moveItemInKanban(
  id: string,
  groupByPropertyId: string,
  optionId: string,
  position: number
): Promise<void> {
  const item = await getItem(id);
  if (!item) throw new Error(`Ítem no encontrado: ${id}`);
  await updateItem(id, {
    properties: { ...item.properties, [groupByPropertyId]: optionId },
    position,
  });
}

export async function deleteItem(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    await assertAdminMock();
    const index = mockItems.findIndex((item) => item.id === id);
    if (index !== -1) mockItems.splice(index, 1);
    revalidatePath("/planner", "layout");
    return;
  }
  const supabase = await createClient();
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/planner", "layout");
}
