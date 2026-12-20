import { useEffect, useId, useRef } from "react";
import { StatusBadge } from "./StatusBadge";
import { formatCreatedAt, formatDuration } from "./run-display";
import type { RunDetailsProps } from "./types/run-details-props.interface";
import styles from "./RunDetails.module.css";

export function RunDetails({ run, onClose }: RunDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const logsId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles["run-details"]}
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <header className={styles["run-details__heading"]}>
        <div>
          <StatusBadge status={run.status} />
          <h2 id={titleId} className={styles["run-details__title"]}>{run.name}</h2>
        </div>
        <button type="button" className={styles["run-details__close"]} onClick={() => dialogRef.current?.close()}>
          Close
        </button>
      </header>

      <dl className={styles["run-details__metadata"]}>
        <div className={styles["run-details__field"]}>
          <dt className={styles["run-details__term"]}>Run ID</dt>
          <dd className={styles["run-details__value"]}><code>{run.id}</code></dd>
        </div>
        <div className={styles["run-details__field"]}>
          <dt className={styles["run-details__term"]}>Repository</dt>
          <dd className={styles["run-details__value"]}><code>{run.repository}</code></dd>
        </div>
        <div className={styles["run-details__field"]}>
          <dt className={styles["run-details__term"]}>Branch</dt>
          <dd className={styles["run-details__value"]}><code>{run.branch}</code></dd>
        </div>
        <div className={styles["run-details__field"]}>
          <dt className={styles["run-details__term"]}>Created</dt>
          <dd className={styles["run-details__value"]}>
            <time dateTime={run.createdAt}>{formatCreatedAt(run.createdAt)}</time>
          </dd>
        </div>
        {run.durationSeconds !== undefined && (
          <div className={styles["run-details__field"]}>
            <dt className={styles["run-details__term"]}>Duration</dt>
            <dd className={styles["run-details__value"]}>{formatDuration(run.durationSeconds)}</dd>
          </div>
        )}
      </dl>

      <section className={styles["run-details__section"]}>
        <h3 id={logsId} className={styles["run-details__section-title"]}>Logs</h3>
        <pre className={styles["run-details__logs"]} tabIndex={0} role="region" aria-labelledby={logsId}>
          {run.logs.join("\n")}
        </pre>
      </section>
      {run.result !== undefined && (
        <section className={styles["run-details__section"]}>
          <h3 className={styles["run-details__section-title"]}>Result</h3>
          <p className={styles["run-details__result"]}>{run.result}</p>
        </section>
      )}
    </dialog>
  );
}
