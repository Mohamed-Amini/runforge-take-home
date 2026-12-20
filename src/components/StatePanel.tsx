import type { StatePanelProps } from "./types/state-panel-props.type";
import styles from "./StatePanel.module.css";

export function StatePanel(props: StatePanelProps) {
  if (props.kind === "loading") {
    return <p className={styles["state-panel"]}>{props.message}</p>;
  }

  return (
    <div className={styles["state-panel"]}>
      <p className={styles["state-panel__message"]} role={props.kind === "error" ? "alert" : undefined}>
        {props.message}
      </p>
      <button type="button" className={styles["state-panel__action"]} onClick={props.onAction}>
        {props.actionLabel}
      </button>
    </div>
  );
}
