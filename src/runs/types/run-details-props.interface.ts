import type { Run } from "./run.interface";

export interface RunDetailsProps {
  run: Run;
  onClose: () => void;
}
