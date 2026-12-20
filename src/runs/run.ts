export type RunStatus = "queued" | "running" | "succeeded" | "failed";

export type StatusFilter = "all" | RunStatus;

export interface Run {
  id: string;
  name: string;
  repository: string;
  branch: string;
  createdAt: string;
  status: RunStatus;
  durationSeconds?: number;
  logs: string[];
  result?: string;
}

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
