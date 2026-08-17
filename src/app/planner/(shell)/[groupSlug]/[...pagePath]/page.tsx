import { notFound } from "next/navigation";
import {
  getAllProfiles,
  getCurrentProfile,
  getDatabaseProperties,
  getGroupBreadcrumb,
  getGroupBySlug,
  getItems,
  getPage,
  getPageBreadcrumb,
  getPages,
} from "@/lib/planner/actions";
import { DatabaseView } from "@/components/planner/DatabaseView";
import { PageContentView } from "@/components/planner/PageContentView";
import { BoardView } from "@/components/planner/BoardView";
import { Breadcrumb } from "@/components/planner/Breadcrumb";
import { IconPicker } from "@/components/planner/IconPicker";

export default async function PlannerPagePage({
  params,
}: {
  params: Promise<{ groupSlug: string; pagePath: string[] }>;
}) {
  const { groupSlug, pagePath } = await params;
  const group = await getGroupBySlug(groupSlug);
  if (!group) notFound();

  const pageId = pagePath[pagePath.length - 1];
  const page = await getPage(pageId);
  if (!page || page.group_id !== group.id) notFound();

  const [profile, breadcrumbGroups, breadcrumbPages] = await Promise.all([
    getCurrentProfile(),
    getGroupBreadcrumb(group.id),
    getPageBreadcrumb(page.id),
  ]);
  const isAdmin = profile?.role === "admin";

  if (page.type === "database") {
    const [items, properties, profiles] = await Promise.all([
      getItems(page.id),
      getDatabaseProperties(page.id),
      getAllProfiles(),
    ]);
    return (
      <DatabaseView
        page={page}
        items={items}
        properties={properties}
        profiles={profiles}
        isAdmin={isAdmin}
        breadcrumbGroups={breadcrumbGroups}
        breadcrumbPages={breadcrumbPages}
      />
    );
  }

  if (page.type === "board") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Breadcrumb groups={breadcrumbGroups} pages={breadcrumbPages} />
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <IconPicker
            icon={page.icon}
            iconUrl={page.icon_url}
            entity={{ kind: "page", id: page.id }}
            editable={isAdmin}
          />
          <h1 style={{ fontSize: 26 }}>{page.title}</h1>
        </div>
        <BoardView pageId={page.id} boardData={page.board_data} isAdmin={isAdmin} />
      </div>
    );
  }

  const childPages = await getPages(group.id, page.id);
  return (
    <PageContentView
      page={page}
      childPages={childPages}
      groupSlug={group.slug}
      isAdmin={isAdmin}
      breadcrumbGroups={breadcrumbGroups}
      breadcrumbPages={breadcrumbPages}
    />
  );
}
