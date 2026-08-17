import { notFound } from "next/navigation";
import {
  getAccessibleGroups,
  getAllProfiles,
  getCurrentProfile,
  getDatabaseProperties,
  getGroupBreadcrumb,
  getItem,
  getPageBreadcrumb,
} from "@/lib/planner/actions";
import { ItemDetail } from "@/components/planner/ItemDetail";

export default async function PlannerItemPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  const item = await getItem(itemId);
  if (!item) notFound();

  const [properties, profiles, groups, profile, breadcrumbGroups, breadcrumbPages] = await Promise.all([
    getDatabaseProperties(item.database_id),
    getAllProfiles(),
    getAccessibleGroups(),
    getCurrentProfile(),
    getGroupBreadcrumb(item.group_id),
    getPageBreadcrumb(item.database_id),
  ]);

  const group = groups.find((g) => g.id === item.group_id);
  const backHref = group ? `/planner/${group.slug}/${item.database_id}` : "/planner";

  return (
    <ItemDetail
      item={item}
      properties={properties}
      profiles={profiles}
      backHref={backHref}
      isAdmin={profile?.role === "admin"}
      breadcrumbGroups={breadcrumbGroups}
      breadcrumbPages={breadcrumbPages}
    />
  );
}
