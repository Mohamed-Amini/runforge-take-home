import { statusLabels } from "./run-display";
import type { StatusBadgeProps } from "./types/status-badge-props.interface";
import styles from "./StatusBadge.module.css";

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={styles.badge} data-status={status}>{statusLabels[status]}</span>;
}
