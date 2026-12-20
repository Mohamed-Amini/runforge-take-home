import type { Run } from "../types/run.interface";
import type { RunSort } from "../types/run-sort.type";

export interface RunListProps {
  runs: readonly Run[];
  sort: RunSort;
  selectedId: string | undefined;
  onOpenRun: (id: string) => void;
}
