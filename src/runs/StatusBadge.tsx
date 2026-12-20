import type { RunStatus } from "./run";
import { statusLabels } from "./run-display";
import styles from "./StatusBadge.module.css";

export function StatusBadge({ status }: { status: RunStatus }) {
  return <span className={styles.badge} data-status={status}>{statusLabels[status]}</span>;
}
