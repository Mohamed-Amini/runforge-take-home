import type { StatusFilter } from "./status-filter.type";

export interface RunFilterState {
  query: string;
  status: StatusFilter;
}
