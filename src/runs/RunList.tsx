import { StatusBadge } from "./StatusBadge";
import type { Run } from "./run";
import { formatCreatedAt, formatDuration } from "./run-display";
import styles from "./RunList.module.css";

interface RunListProps {
  runs: readonly Run[];
  selectedId: string | undefined;
  onOpenRun: (id: string) => void;
}

export function RunList({ runs, selectedId, onOpenRun }: RunListProps) {
  return (
    <>
      <div className={styles.tableWrap}>
        <table className={styles.table} aria-label="Agent runs">
          <thead>
            <tr>
              <th scope="col">Run</th>
              <th scope="col">Repository / branch</th>
              <th scope="col">Status</th>
              <th scope="col">Created</th>
              <th scope="col">Duration</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr
                key={run.id}
                data-selected={run.id === selectedId}
                onClick={(event) => {
                  event.currentTarget.querySelector("button")?.focus();
                  onOpenRun(run.id);
                }}
              >
                <th scope="row">
                  <button
                    type="button"
                    className={styles.runButton}
                    aria-label={`Open ${run.name}`}
                    aria-haspopup="dialog"
                  >
                    {run.name}
                  </button>
                </th>
                <td>
                  <span className={styles.repository}>{run.repository}</span>
                  <code className={styles.branch}>{run.branch}</code>
                </td>
                <td><StatusBadge status={run.status} /></td>
                <td className={styles.timing}>
                  <time dateTime={run.createdAt}>{formatCreatedAt(run.createdAt)}</time>
                </td>
                <td className={styles.timing}>{formatDuration(run.durationSeconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className={styles.cards} aria-label="Agent runs">
        {runs.map((run) => (
          <li key={run.id}>
            <button
              type="button"
              className={styles.card}
              aria-label={`Open ${run.name}`}
              aria-haspopup="dialog"
              onClick={(event) => {
                event.currentTarget.focus();
                onOpenRun(run.id);
              }}
            >
              <span className={styles.cardTitle}>
                {run.name}<span className={styles.cardArrow} aria-hidden="true">›</span>
              </span>
              <span className={styles.repository}>{run.repository}</span>
              <code className={styles.branch}>{run.branch}</code>
              <span className={styles.cardFooter}>
                <StatusBadge status={run.status} />
                <span className={styles.timing}>
                  <time dateTime={run.createdAt}>{formatCreatedAt(run.createdAt)}</time>
                  {run.durationSeconds !== undefined && ` · ${formatDuration(run.durationSeconds)}`}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
