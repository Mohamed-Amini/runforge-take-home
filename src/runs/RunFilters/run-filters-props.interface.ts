import type { Ref } from "react";
import type { RunSort } from "../types/run-sort.type";
import type { StatusFilter } from "../types/status-filter.type";

export interface RunFiltersProps {
  query: string;
  status: StatusFilter;
  sort: RunSort;
  searchInputRef: Ref<HTMLInputElement>;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
  onSortChange: (value: RunSort) => void;
}
