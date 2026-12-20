import type { RunStatus } from "./types/run-status.type";

export const statusLabels = {
  queued: "Queued",
  running: "Running",
  succeeded: "Succeeded",
  failed: "Failed",
} satisfies Record<RunStatus, string>;

const dateFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  hourCycle: "h23",
});

export function formatCreatedAt(date: string): string | undefined {
  const createdAt = new Date(date);
  return Number.isNaN(createdAt.getTime()) ? undefined : dateFormatter.format(createdAt);
}

export function formatDuration(seconds: number | undefined): string {
  if (seconds === undefined) return "—";
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}
