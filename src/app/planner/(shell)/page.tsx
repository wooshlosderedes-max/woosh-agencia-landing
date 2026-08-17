import { redirect } from "next/navigation";
import Link from "next/link";
import { getAccessibleGroups, getCurrentProfile } from "@/lib/planner/actions";
import { Window } from "@/components/planner/Window";
import { CreateGroupButton } from "@/components/planner/CreateGroupButton";
import styles from "./dashboard.module.css";

export default async function PlannerDashboardPage() {
  const profile = await getCurrentProfile();
  const groups = await getAccessibleGroups();

  if (profile?.role === "cliente") {
    const own = groups.find((group) => group.id === profile.group_id) ?? groups[0];
    if (own) redirect(`/planner/${own.slug}`);
  }

  const groupIds = new Set(groups.map((group) => group.id));
  const roots = groups.filter(
    (group) => !group.parent_group_id || !groupIds.has(group.parent_group_id)
  );
  const childrenOf = (id: string) => groups.filter((group) => group.parent_group_id === id);

  return (
    <div className={styles.page}>
      <div className={styles.headRow}>
        <h1 className={styles.heading}>Grupos</h1>
        {profile?.role === "admin" && <CreateGroupButton groups={groups} />}
      </div>
      <div className={styles.grid}>
        {roots.map((group) => {
          const children = childrenOf(group.id);
          return (
            <Window key={group.id} title={`${group.icon ? `${group.icon} ` : ""}${group.name}`}>
              <Link href={`/planner/${group.slug}`} className={styles.link}>
                Ver grupo →
              </Link>
              {children.length > 0 && (
                <div className={styles.children}>
                  {children.map((child) => (
                    <Link key={child.id} href={`/planner/${child.slug}`} className={styles.childLink}>
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </Window>
          );
        })}
      </div>
    </div>
  );
}
