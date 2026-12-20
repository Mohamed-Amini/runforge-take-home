import type { Run } from "./types/run.interface";
import type { StatusFilter } from "./types/status-filter.type";

export function filterRuns(
  runs: readonly Run[],
  query: string,
  status: StatusFilter,
): Run[] {
  const needle = query.trim().toLowerCase();

  return runs.filter((run) => {
    const matchesStatus = status === "all" || run.status === status;
    const matchesQuery =
      needle.length === 0 ||
      run.name.toLowerCase().includes(needle) ||
      run.repository.toLowerCase().includes(needle);

    return matchesStatus && matchesQuery;
  });
}
