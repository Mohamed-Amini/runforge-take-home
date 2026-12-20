import { useEffect, useId, useRef } from "react";
import type { Run } from "./run";
import { formatCreatedAt, formatDuration, statusLabels } from "./run-display";
import styles from "./RunDetails.module.css";

interface RunDetailsProps {
  run: Run;
  onClose: () => void;
}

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
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <header className={styles.heading}>
        <div>
          <span className={styles.status} data-status={run.status}>{statusLabels[run.status]}</span>
          <h2 id={titleId}>{run.name}</h2>
        </div>
        <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()}>
          Close
        </button>
      </header>

      <dl className={styles.metadata}>
        <div><dt>Run ID</dt><dd><code>{run.id}</code></dd></div>
        <div><dt>Repository</dt><dd><code>{run.repository}</code></dd></div>
        <div><dt>Branch</dt><dd><code>{run.branch}</code></dd></div>
        <div>
          <dt>Created</dt>
          <dd><time dateTime={run.createdAt}>{formatCreatedAt(run.createdAt)}</time></dd>
        </div>
        {run.durationSeconds !== undefined && (
          <div><dt>Duration</dt><dd>{formatDuration(run.durationSeconds)}</dd></div>
        )}
      </dl>

      <section className={styles.section}>
        <h3 id={logsId}>Logs</h3>
        <pre className={styles.logs} tabIndex={0} role="region" aria-labelledby={logsId}>
          {run.logs.join("\n")}
        </pre>
      </section>
      {run.result !== undefined && (
        <section className={styles.section}>
          <h3>Result</h3>
          <p className={styles.result}>{run.result}</p>
        </section>
      )}
    </dialog>
  );
}
