import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getChildGroups,
  getCurrentProfile,
  getGroupBreadcrumb,
  getGroupBySlug,
  getPages,
} from "@/lib/planner/actions";
import { Breadcrumb } from "@/components/planner/Breadcrumb";
import { IconPicker } from "@/components/planner/IconPicker";
import { CreatePageButtons } from "@/components/planner/CreatePageButtons";
import styles from "../dashboard.module.css";

export default async function GroupHomePage({
  params,
}: {
  params: Promise<{ groupSlug: string }>;
}) {
  const { groupSlug } = await params;
  const group = await getGroupBySlug(groupSlug);
  if (!group) notFound();

  const [children, pages, breadcrumbGroups, profile] = await Promise.all([
    getChildGroups(group.id),
    getPages(group.id, null),
    getGroupBreadcrumb(group.id),
    getCurrentProfile(),
  ]);
  const isAdmin = profile?.role === "admin";

  return (
    <div className={styles.page}>
      <Breadcrumb groups={breadcrumbGroups} />

      <div className={styles.headRow}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <IconPicker
            icon={group.icon}
            iconUrl={group.icon_url}
            entity={{ kind: "group", id: group.id }}
            editable={isAdmin}
          />
          <h1 className={styles.heading}>{group.name}</h1>
        </div>
      </div>

      {children.length > 0 && (
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Cuentas</span>
          <div className={styles.children}>
            {children.map((child) => (
              <Link key={child.id} href={`/planner/${child.slug}`} className={styles.childLink}>
                {child.icon ? `${child.icon} ` : ""}
                {child.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className={styles.section}>
        <span className={styles.sectionTitle}>Páginas</span>
        <div className={styles.pageList}>
          {pages.map((page) => (
            <Link key={page.id} href={`/planner/${group.slug}/${page.id}`} className={styles.pageLink}>
              {page.icon ? `${page.icon} ` : ""}
              {page.title}
            </Link>
          ))}
          {pages.length === 0 && <p>Todavía no hay páginas en este grupo.</p>}
        </div>
        {isAdmin && (
          <CreatePageButtons groupId={group.id} parentPageId={null} groupSlug={group.slug} />
        )}
      </div>
    </div>
  );
}
