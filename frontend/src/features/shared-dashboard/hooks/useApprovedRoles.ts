import { useEffect, useState } from "react";
import { roleRequestApi, participantApi } from "../../../api/endpoints";

/**
 * Fetches the current participant's approved roles and returns them
 * as an array of uppercase role-key strings (e.g. ["MINER", "TRADER"]).
 */
export function useApprovedRoles() {
  const [approvedRoles, setApprovedRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      roleRequestApi.getMe(),
      participantApi.getMe(),
    ])
      .then(([rrRes, pRes]) => {
        const rrList: any[] = Array.isArray(rrRes.data) ? rrRes.data : [];
        const pList: any[] = Array.isArray(pRes.data?.roleRequests)
          ? pRes.data.roleRequests
          : [];
        const combined = [...rrList, ...pList];

        const approved = Array.from(
          new Set(
            combined
              .filter((r) => (r.status || "").toUpperCase() === "APPROVED")
              .map((r) => (r.requestedRole || "").toUpperCase())
          )
        );
        setApprovedRoles(approved);
      })
      .catch((err) => {
        console.error("useApprovedRoles error:", err);
        setApprovedRoles([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return { approvedRoles, loading };
}
