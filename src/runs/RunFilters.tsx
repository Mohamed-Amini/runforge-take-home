import { useId } from "react";
import type { StatusFilter } from "./run";
import { statusLabels } from "./run-display";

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

  return (
    <div>
      <label htmlFor={searchId}>Search runs</label>
      <input
        id={searchId}
        type="search"
        placeholder="Search runs or repositories"
        value={query}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
      />
      <label htmlFor={statusId}>Status</label>
      <select
        id={statusId}
        value={status}
        onChange={(event) => {
          const option = filterOptions.find(([value]) => value === event.currentTarget.value);
          if (option) onStatusChange(option[0]);
        }}
      >
        {filterOptions.map(([value, label]) => (
          <option value={value} key={value}>{label}</option>
        ))}
      </select>
    </div>
  );
}
