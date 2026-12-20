import type { StatusFilter } from "./status-filter.type";

export interface RunFiltersProps {
  query: string;
  status: StatusFilter;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
}
