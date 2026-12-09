import { useMemo } from "react";

import { useActivities } from "@/modules/activities/hooks/useActivities";
import { useHealthMetrics } from "@/modules/health/hooks/useHealth";

import { computeReadiness } from "../services/readiness.service";
import { computeSmartInsightReport } from "../services/smart-ai.service";

export const insightKeys = {
  all: ["insights"] as const,
  readiness: (userId: string | null) => ["insights", "readiness", userId] as const,
};

/**
 * Combines the latest health metrics and activities into a readiness result.
 * The computation is pure; this hook only wires cached queries together.
 */
export function useReadiness() {
  const health = useHealthMetrics(30);
  const activities = useActivities();

  const readiness = useMemo(
    () => computeReadiness(health.data?.metrics ?? [], activities.data ?? []),
    [health.data, activities.data],
  );
  const smartReport = useMemo(
    () => computeSmartInsightReport(health.data?.metrics ?? [], activities.data ?? []),
    [health.data, activities.data],
  );

  return {
    readiness,
    smartReport,
    isLoading: health.isLoading || activities.isLoading,
    isError: health.isError || activities.isError,
    refetch: () => {
      void health.refetch();
      void activities.refetch();
    },
  };
}
