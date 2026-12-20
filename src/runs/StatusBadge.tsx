import { statusLabels } from "./run-display";
import type { StatusBadgeProps } from "./types/status-badge-props.interface";
import styles from "./StatusBadge.module.css";

export function StatusBadge({ status }: StatusBadgeProps) {
  const badgeClass = `${styles["status-badge"]} ${styles[`status-badge--${status}`]}`;
  return <span className={badgeClass}>{statusLabels[status]}</span>;
}
