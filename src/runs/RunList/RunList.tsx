import { useId } from "react";
import { RunTimestamp } from "../RunTimestamp/RunTimestamp";
import { StatusBadge } from "../StatusBadge/StatusBadge";
import { formatDuration } from "../run-display";
import type { RunListProps } from "./run-list-props.interface";
import styles from "./RunList.module.css";

const timingCell = `${styles["run-list__cell"]} ${styles["run-list__timing"]}`;
const row = styles["run-list__row"];
const selectedRow = `${row} ${styles["run-list__row--selected"]}`;
const card = styles["run-list__card"];
const selectedCard = `${card} ${styles["run-list__card--selected"]}`;
const cardRepository = `${styles["run-list__repository"]} ${styles["run-list__repository--compact"]}`;

export function RunList({ runs, sort, selectedId, onOpenRun }: RunListProps) {
  const cardDescriptionId = useId();
  const sortByDuration = sort.startsWith("duration");
  const sortDirection = sort.endsWith("asc") ? "ascending" : "descending";

  return (
    <div className={styles["run-list"]}>
      <div className={styles["run-list__table-wrap"]} tabIndex={0} role="region" aria-label="Scrollable agent runs">
        <table className={styles["run-list__table"]} aria-label="Agent runs">
          <thead className={styles["run-list__head"]}>
            <tr>
              <th scope="col" className={styles["run-list__heading"]}>Run</th>
              <th scope="col" className={styles["run-list__heading"]}>Repository / branch</th>
              <th scope="col" className={styles["run-list__heading"]}>Status</th>
              <th scope="col" className={styles["run-list__heading"]} aria-sort={sortByDuration ? undefined : sortDirection}>
                Created
              </th>
              <th scope="col" className={styles["run-list__heading"]} aria-sort={sortByDuration ? sortDirection : undefined}>
                Duration
              </th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr
                key={run.id}
                className={run.id === selectedId ? selectedRow : row}
                onClick={(event) => {
                  const button = event.currentTarget.querySelector("button");
                  const selection = window.getSelection();
                  const selectingRowText =
                    selection && !selection.isCollapsed && selection.containsNode(event.currentTarget, true);
                  if (event.target !== button && selectingRowText) return;
                  button?.focus();
                  onOpenRun(run.id);
                }}
              >
                <th scope="row" className={styles["run-list__cell"]}>
                  <button
                    type="button"
                    data-run-opener={run.id}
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
                  <RunTimestamp createdAt={run.createdAt} />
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
              data-run-opener={run.id}
              className={run.id === selectedId ? selectedCard : card}
              aria-label={`Open ${run.name}`}
              aria-haspopup="dialog"
              aria-describedby={`${cardDescriptionId}-${run.id}`}
              onClick={(event) => {
                event.currentTarget.focus();
                onOpenRun(run.id);
              }}
            >
              <span className={styles["run-list__card-title"]}>
                <span className={styles["run-list__card-name"]}>{run.name}</span>
                <span className={styles["run-list__card-arrow"]} aria-hidden="true">›</span>
              </span>
              <span id={`${cardDescriptionId}-${run.id}`} className={styles["run-list__card-metadata"]}>
                <span className={cardRepository}>{run.repository}</span>
                <code className={styles["run-list__branch"]}>{run.branch}</code>
                <span className={styles["run-list__card-footer"]}>
                  <StatusBadge status={run.status} />
                  <span className={styles["run-list__timing"]}>
                    <RunTimestamp createdAt={run.createdAt} />
                    {run.durationSeconds !== undefined && ` · ${formatDuration(run.durationSeconds)}`}
                  </span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
