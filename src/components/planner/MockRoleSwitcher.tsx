"use client";

import { useRouter } from "next/navigation";
import { setMockCurrentProfile } from "@/lib/planner/mock-role-actions";
import styles from "./MockRoleSwitcher.module.css";

const OPTIONS = [
  { id: "profile-rodri", label: "Admin (Rodri)" },
  { id: "profile-cliente-mas-clean", label: "Cliente (MAS Clean)" },
];

interface MockRoleSwitcherProps {
  currentProfileId: string | null;
}

export function MockRoleSwitcher({ currentProfileId }: MockRoleSwitcherProps) {
  const router = useRouter();

  async function switchTo(profileId: string) {
    await setMockCurrentProfile(profileId);
    router.push("/planner");
    router.refresh();
  }

  return (
    <div className={styles.switcher}>
      <span>Ver como</span>
      {OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          className={`${styles.button} ${currentProfileId === option.id ? styles.buttonActive : ""}`}
          onClick={() => switchTo(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
