import type { Run } from "./run";
import { formatCreatedAt, formatDuration, statusLabels } from "./run-display";

interface RunListProps {
  runs: readonly Run[];
  onOpenRun: (id: string) => void;
}

export function RunList({ runs, onOpenRun }: RunListProps) {
  return (
    <table aria-label="Agent runs">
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
          <tr key={run.id}>
            <th scope="row">
              <button type="button" onClick={(event) => {
                event.currentTarget.focus();
                onOpenRun(run.id);
              }}>
                {run.name}
              </button>
            </th>
            <td>
              <div>{run.repository}</div>
              <code>{run.branch}</code>
            </td>
            <td>{statusLabels[run.status]}</td>
            <td>
              <time dateTime={run.createdAt}>{formatCreatedAt(run.createdAt)}</time>
            </td>
            <td>{formatDuration(run.durationSeconds)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
