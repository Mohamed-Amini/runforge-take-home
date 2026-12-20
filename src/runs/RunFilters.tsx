import { useId } from "react";
import { statusLabels } from "./run-display";
import type { RunFiltersProps } from "./types/run-filters-props.interface";
import type { RunSort } from "./types/run-sort.type";
import type { StatusFilter } from "./types/status-filter.type";
import styles from "./RunFilters.module.css";

const filterOptions = [
  ["all", "All"],
  ["queued", statusLabels.queued],
  ["running", statusLabels.running],
  ["succeeded", statusLabels.succeeded],
  ["failed", statusLabels.failed],
] as const satisfies ReadonlyArray<readonly [StatusFilter, string]>;

const sortOptions = [
  ["date-desc", "Newest first"],
  ["date-asc", "Oldest first"],
  ["duration-desc", "Longest duration"],
  ["duration-asc", "Shortest duration"],
] as const satisfies ReadonlyArray<readonly [RunSort, string]>;

export function RunFilters({
  query,
  status,
  sort,
  searchInputRef,
  onQueryChange,
  onStatusChange,
  onSortChange,
}: RunFiltersProps) {
  const searchId = useId();
  const statusId = useId();
  const radioName = useId();
  const sortId = useId();

  return (
    <div className={styles["run-filters"]}>
      <div className={styles["run-filters__search-group"]}>
        <label className={styles["run-filters__label"]} htmlFor={searchId}>Search runs</label>
        <input
          ref={searchInputRef}
          className={styles["run-filters__search"]}
          id={searchId}
          type="search"
          placeholder="Search runs or repositories"
          value={query}
          onChange={(event) => onQueryChange(event.currentTarget.value)}
        />
      </div>
      <fieldset className={styles["run-filters__status-group"]}>
        <legend className={styles["run-filters__label"]}>Status</legend>
        <div className={styles["run-filters__options"]}>
          {filterOptions.map(([value, label]) => (
            <label className={styles["run-filters__option"]} key={value}>
              <input
                className={styles["run-filters__radio"]}
                type="radio"
                name={radioName}
                value={value}
                checked={status === value}
                onChange={() => onStatusChange(value)}
              />
              <span className={styles["run-filters__option-text"]}>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={styles["run-filters__status-select"]}>
        <label className={styles["run-filters__label"]} htmlFor={statusId}>Status</label>
        <select
          id={statusId}
          className={styles["run-filters__select"]}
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
      <div className={styles["run-filters__sort-group"]}>
        <label className={styles["run-filters__label"]} htmlFor={sortId}>Sort by</label>
        <select
          id={sortId}
          className={styles["run-filters__select"]}
          value={sort}
          onChange={(event) => {
            const option = sortOptions.find(([value]) => value === event.currentTarget.value);
            if (option) onSortChange(option[0]);
          }}
        >
          {sortOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>
      </div>
    </div>
  );
}
