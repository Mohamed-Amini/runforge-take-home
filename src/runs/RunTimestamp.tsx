import { formatCreatedAt } from "./run-display";
import type { RunTimestampProps } from "./types/run-timestamp-props.interface";

export function RunTimestamp({ createdAt }: RunTimestampProps) {
  const formattedDate = formatCreatedAt(createdAt);
  if (!formattedDate) return <span>Unknown date</span>;
  return <time dateTime={createdAt}>{formattedDate}</time>;
}
