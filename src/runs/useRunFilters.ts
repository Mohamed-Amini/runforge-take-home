import { useEffect, useState } from "react";
import { statusLabels } from "./run-display";
import type { RunFilterState } from "./types/run-filter-state.interface";
import type { StatusFilter } from "./types/status-filter.type";

function isStatusFilter(value: string | null): value is StatusFilter {
  return value === "all" || (value !== null && Object.hasOwn(statusLabels, value));
}

function readFilters(): RunFilterState {
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status");
  return { query: params.get("q") ?? "", status: isStatusFilter(status) ? status : "all" };
}

export function useRunFilters() {
  const [filters, setFilters] = useState(readFilters);

  useEffect(() => {
    function restoreFilters() {
      setFilters(readFilters());
    }

    window.addEventListener("popstate", restoreFilters);
    return () => window.removeEventListener("popstate", restoreFilters);
  }, []);

  function updateFilters(next: RunFilterState, historyMode: "push" | "replace" = "push") {
    const url = new URL(window.location.href);
    const query = next.query.trim();

    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");

    if (next.status === "all") url.searchParams.delete("status");
    else url.searchParams.set("status", next.status);

    if (url.href !== window.location.href) {
      if (historyMode === "replace") window.history.replaceState(window.history.state, "", url);
      else window.history.pushState(window.history.state, "", url);
    }
    setFilters(next);
  }

  return { filters, updateFilters };
}
