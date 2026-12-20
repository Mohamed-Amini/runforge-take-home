import type { Ref } from "react";
import type { StatusFilter } from "./status-filter.type";

export interface RunFiltersProps {
  query: string;
  status: StatusFilter;
  searchInputRef: Ref<HTMLInputElement>;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
}
