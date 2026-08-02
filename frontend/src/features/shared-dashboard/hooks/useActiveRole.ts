import { useEffect, useState } from "react";
import { useApprovedRoles } from "./useApprovedRoles";

export function getActiveRole(approvedRoles: string[]): string {
  const saved = localStorage.getItem("activeRole");
  if (saved && approvedRoles.includes(saved)) {
    return saved;
  }
  return approvedRoles[0] || "MINER";
}

export function useActiveRole() {
  const { approvedRoles, loading } = useApprovedRoles();
  const [activeRole, setActiveRoleState] = useState<string>(() =>
    getActiveRole(approvedRoles)
  );

  useEffect(() => {
    if (!loading && approvedRoles.length > 0) {
      setActiveRoleState(getActiveRole(approvedRoles));
    }
  }, [approvedRoles, loading]);

  const setActiveRole = (role: string) => {
    localStorage.setItem("activeRole", role);
    setActiveRoleState(role);
  };

  return {
    activeRole,
    setActiveRole,
    approvedRoles,
    loading,
  };
}
