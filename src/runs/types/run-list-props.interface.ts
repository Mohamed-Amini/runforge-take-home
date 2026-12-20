import type { Run } from "./run.interface";
import type { RunSort } from "./run-sort.type";

export interface RunListProps {
  runs: readonly Run[];
  sort: RunSort;
  selectedId: string | undefined;
  onOpenRun: (id: string) => void;
}
