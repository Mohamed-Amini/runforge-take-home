import { useEffect, useRef, useState } from "react";
import { StatePanel } from "../../components/StatePanel/StatePanel";
import { WorkspaceHeader } from "../../components/WorkspaceHeader/WorkspaceHeader";
import { RunDetails } from "../RunDetails/RunDetails";
import { RunFilters } from "../RunFilters/RunFilters";
import { RunList } from "../RunList/RunList";
import { loadRuns } from "../mock-runs";
import { filterRuns, sortRuns } from "../run";
import { statusLabels } from "../run-display";
import { useRunFilters } from "../useRunFilters";
import type { RequestState } from "../types/request-state.type";
import type { RunSort } from "../types/run-sort.type";
import styles from "./RunsPage.module.css";

export function RunsPage() {
  const [request, setRequest] = useState<RequestState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const { filters, updateFilters } = useRunFilters();
  const { query, status } = filters;
  const [sort, setSort] = useState<RunSort>("date-desc");
  const [selectedId, setSelectedId] = useState<string>();
  const [resultAnnouncement, setResultAnnouncement] = useState("");
  const mainRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pendingFocusRunId = useRef<string | undefined>(undefined);
  const simulateError =
    import.meta.env.DEV && new URLSearchParams(location.search).get("simulate") === "error";

  useEffect(() => {
    let active = true;

    async function requestRuns() {
      try {
        const runs = await loadRuns();
        if (simulateError && attempt === 0) throw new Error("Simulated load failure");
        if (active) setRequest({ kind: "ready", runs });
      } catch {
        if (active) setRequest({ kind: "error" });
      }
    }

    void requestRuns();
    return () => { active = false; };
  }, [attempt, simulateError]);

  const visibleRuns = request.kind === "ready" ? sortRuns(filterRuns(request.runs, query, status), sort) : [];
  const selectedRun = request.kind === "ready" ? request.runs.find((run) => run.id === selectedId) : undefined;
  const count = visibleRuns.length;
  const countText = request.kind === "ready" ? `${count} of ${request.runs.length} runs` : "";
  const searchTerm = query.trim();
  const statusContext = status === "all" ? "" : ` Status filter: ${statusLabels[status]}.`;
  const searchContext = searchTerm ? ` Search: ${searchTerm}.` : "";
  const nextAnnouncement = countText && `Showing ${countText}.${statusContext}${searchContext}`;

  useEffect(() => {
    if (!nextAnnouncement) return;
    const timer = window.setTimeout(() => setResultAnnouncement(nextAnnouncement), 250);
    return () => window.clearTimeout(timer);
  }, [nextAnnouncement]);

  useEffect(() => {
    if (selectedId === undefined) return;
    const runId = selectedId;

    function handlePopState() {
      dismissDetails(runId);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [selectedId]);

  useEffect(() => {
    if (selectedId !== undefined) return;
    const runId = pendingFocusRunId.current;
    if (runId === undefined) return;
    pendingFocusRunId.current = undefined;
    const openers = mainRef.current?.querySelectorAll<HTMLButtonElement>("button[data-run-opener]");
    const visibleOpener = Array.from(openers ?? []).find(
      (button) => button.dataset.runOpener === runId && button.getClientRects().length > 0,
    );
    (visibleOpener ?? headingRef.current)?.focus();
  }, [selectedId]);

  const pageClass = selectedRun
    ? `${styles["runs-page"]} ${styles["runs-page--details-open"]}`
    : styles["runs-page"];

  function retry() {
    headingRef.current?.focus();
    setRequest({ kind: "loading" });
    setAttempt((previous) => previous + 1);
  }

  function clearFilters() {
    updateFilters({ query: "", status: "all" });
    searchInputRef.current?.focus();
  }

  function dismissDetails(runId: string) {
    pendingFocusRunId.current = runId;
    setSelectedId(undefined);
  }

  function closeDetails() {
    if (selectedId === undefined) return;
    if (window.history.state?.runDetailsId === selectedId) {
      window.history.back();
      return;
    }
    dismissDetails(selectedId);
  }

  function openDetails(runId: string) {
    window.history.pushState(
      { ...window.history.state, runDetailsId: runId },
      "",
      window.location.href,
    );
    setSelectedId(runId);
  }

  return (
    <div className={pageClass}>
      <WorkspaceHeader />
      <main ref={mainRef} className={styles["runs-page__main"]}>
        <h1 ref={headingRef} tabIndex={-1} className={styles["runs-page__title"]}>Runs</h1>
        <RunFilters
          query={query}
          status={status}
          sort={sort}
          searchInputRef={searchInputRef}
          onQueryChange={(value) => updateFilters({ ...filters, query: value }, "replace")}
          onStatusChange={(value) => updateFilters({ ...filters, status: value })}
          onSortChange={setSort}
        />
        <p role="status" className={styles["runs-page__announcement"]}>
          {request.kind === "loading" ? "Loading agent runs." : request.kind === "ready" ? resultAnnouncement : ""}
        </p>
        <section id="run-history" aria-label="Run history">
          {request.kind === "loading" && <StatePanel kind="loading" message="Loading runs…" />}
          {request.kind === "error" && (
            <StatePanel kind="error" message="Couldn’t load runs." actionLabel="Retry" onAction={retry} />
          )}
          {request.kind === "ready" && (
            <>
              <p className={styles["runs-page__count"]}>{countText}</p>
              {count > 0 ? <RunList runs={visibleRuns} sort={sort} selectedId={selectedId} onOpenRun={openDetails} /> : (
                <StatePanel
                  kind="empty"
                  message="No runs match your search and filters."
                  actionLabel="Clear filters"
                  onAction={clearFilters}
                />
              )}
            </>
          )}
        </section>
      </main>
      {selectedRun && <RunDetails run={selectedRun} onClose={closeDetails} />}
    </div>
  );
}
