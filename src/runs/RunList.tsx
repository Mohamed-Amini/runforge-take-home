import { StatusBadge } from "./StatusBadge";
import { formatCreatedAt, formatDuration } from "./run-display";
import type { RunListProps } from "./types/run-list-props.interface";
import styles from "./RunList.module.css";

const timingCell = `${styles["run-list__cell"]} ${styles["run-list__timing"]}`;
const row = styles["run-list__row"];
const selectedRow = `${row} ${styles["run-list__row--selected"]}`;

export function RunList({ runs, selectedId, onOpenRun }: RunListProps) {
  return (
    <div className={styles["run-list"]}>
      <div className={styles["run-list__table-wrap"]}>
        <table className={styles["run-list__table"]} aria-label="Agent runs">
          <thead className={styles["run-list__head"]}>
            <tr>
              <th scope="col" className={styles["run-list__heading"]}>Run</th>
              <th scope="col" className={styles["run-list__heading"]}>Repository / branch</th>
              <th scope="col" className={styles["run-list__heading"]}>Status</th>
              <th scope="col" className={styles["run-list__heading"]}>Created</th>
              <th scope="col" className={styles["run-list__heading"]}>Duration</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr
                key={run.id}
                className={run.id === selectedId ? selectedRow : row}
                onClick={(event) => {
                  event.currentTarget.querySelector("button")?.focus();
                  onOpenRun(run.id);
                }}
              >
                <th scope="row" className={styles["run-list__cell"]}>
                  <button
                    type="button"
                    className={styles["run-list__button"]}
                    aria-label={`Open ${run.name}`}
                    aria-haspopup="dialog"
                  >
                    {run.name}
                  </button>
                </th>
                <td className={styles["run-list__cell"]}>
                  <span className={styles["run-list__repository"]}>{run.repository}</span>
                  <code className={styles["run-list__branch"]}>{run.branch}</code>
                </td>
                <td className={styles["run-list__cell"]}><StatusBadge status={run.status} /></td>
                <td className={timingCell}>
                  <time dateTime={run.createdAt}>{formatCreatedAt(run.createdAt)}</time>
                </td>
                <td className={timingCell}>{formatDuration(run.durationSeconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className={styles["run-list__cards"]} aria-label="Agent runs">
        {runs.map((run) => (
          <li key={run.id}>
            <button
              type="button"
              className={styles["run-list__card"]}
              aria-label={`Open ${run.name}`}
              aria-haspopup="dialog"
              onClick={(event) => {
                event.currentTarget.focus();
                onOpenRun(run.id);
              }}
            >
              <span className={styles["run-list__card-title"]}>
                {run.name}<span className={styles["run-list__card-arrow"]} aria-hidden="true">›</span>
              </span>
              <span className={styles["run-list__repository"]}>{run.repository}</span>
              <code className={styles["run-list__branch"]}>{run.branch}</code>
              <span className={styles["run-list__card-footer"]}>
                <StatusBadge status={run.status} />
                <span className={styles["run-list__timing"]}>
                  <time dateTime={run.createdAt}>{formatCreatedAt(run.createdAt)}</time>
                  {run.durationSeconds !== undefined && ` · ${formatDuration(run.durationSeconds)}`}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
