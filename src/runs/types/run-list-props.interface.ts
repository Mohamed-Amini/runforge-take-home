import type { Run } from "./run.interface";

export interface RunListProps {
  runs: readonly Run[];
  selectedId: string | undefined;
  onOpenRun: (id: string) => void;
}
