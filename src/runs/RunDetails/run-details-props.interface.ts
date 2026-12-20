import type { Run } from "../types/run.interface";

export interface RunDetailsProps {
  run: Run;
  onClose: () => void;
}
