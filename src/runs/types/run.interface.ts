import type { RunStatus } from "./run-status.type";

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
