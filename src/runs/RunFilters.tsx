import { useId } from "react";
import type { StatusFilter } from "./run";
import { statusLabels } from "./run-display";
import styles from "./RunFilters.module.css";

const filterOptions = [
  ["all", "All"],
  ["queued", statusLabels.queued],
  ["running", statusLabels.running],
  ["succeeded", statusLabels.succeeded],
  ["failed", statusLabels.failed],
] as const satisfies ReadonlyArray<readonly [StatusFilter, string]>;

interface RunFiltersProps {
  query: string;
  status: StatusFilter;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
}

export function RunFilters({
  query,
  status,
  onQueryChange,
  onStatusChange,
}: RunFiltersProps) {
  const searchId = useId();
  const statusId = useId();
  const radioName = useId();

  return (
    <div className={styles.toolbar}>
      <div className={styles.searchGroup}>
        <label className={styles.label} htmlFor={searchId}>Search runs</label>
        <input
          className={styles.search}
          id={searchId}
          type="search"
          placeholder="Search runs or repositories"
          value={query}
          onChange={(event) => onQueryChange(event.currentTarget.value)}
        />
      </div>
      <fieldset className={styles.statusGroup}>
        <legend>Status</legend>
        <div className={styles.options}>
          {filterOptions.map(([value, label]) => (
            <label className={styles.option} key={value}>
              <input
                type="radio"
                name={radioName}
                value={value}
                checked={status === value}
                onChange={() => onStatusChange(value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={styles.statusSelect}>
        <label className={styles.label} htmlFor={statusId}>Status</label>
        <select
          id={statusId}
          className={styles.select}
          value={status}
          onChange={(event) => {
            const option = filterOptions.find(([value]) => value === event.currentTarget.value);
            if (option) onStatusChange(option[0]);
          }}
        >
          {filterOptions.map(([value, label]) => (
            <option value={value} key={value}>{value === "all" ? "All statuses" : label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
