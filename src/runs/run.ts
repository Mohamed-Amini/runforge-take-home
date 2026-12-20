import type { Run } from "./types/run.interface";
import type { RunSort } from "./types/run-sort.type";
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

export function sortRuns(runs: readonly Run[], sort: RunSort): Run[] {
  const byDuration = sort === "duration-asc" || sort === "duration-desc";
  const direction = sort === "date-asc" || sort === "duration-asc" ? 1 : -1;

  function valueOf(run: Run) {
    return byDuration ? run.durationSeconds ?? NaN : Date.parse(run.createdAt);
  }

  return [...runs].sort((a, b) => {
    const first = valueOf(a);
    const second = valueOf(b);
    if (!Number.isFinite(first)) return Number.isFinite(second) ? 1 : 0;
    if (!Number.isFinite(second)) return -1;
    return direction * (first - second);
  });
}
