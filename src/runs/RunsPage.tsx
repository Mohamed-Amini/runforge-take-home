import { useEffect, useRef, useState } from "react";
import { RunDetails } from "./RunDetails";
import { RunFilters } from "./RunFilters";
import { RunList } from "./RunList";
import { loadRuns } from "./mock-runs";
import { filterRuns } from "./run";
import type { RequestState } from "./types/request-state.type";
import type { StatusFilter } from "./types/status-filter.type";
import styles from "./RunsPage.module.css";

export function RunsPage() {
  const [request, setRequest] = useState<RequestState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<string>();
  const [resultAnnouncement, setResultAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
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

  const visibleRuns = request.kind === "ready" ? filterRuns(request.runs, query, status) : [];
  const selectedRun = request.kind === "ready" ? request.runs.find((run) => run.id === selectedId) : undefined;
  const count = visibleRuns.length;
  const countText = request.kind === "ready" ? `${count} of ${request.runs.length} runs` : "";

  useEffect(() => {
    if (!countText) return;
    const timer = window.setTimeout(() => setResultAnnouncement(`Showing ${countText}.`), 250);
    return () => window.clearTimeout(timer);
  }, [countText, query]);

  const pageClass = selectedRun
    ? `${styles["runs-page"]} ${styles["runs-page--details-open"]}`
    : styles["runs-page"];

  function retry() {
    headingRef.current?.focus();
    setRequest({ kind: "loading" });
    setAttempt((previous) => previous + 1);
  }

  function clearFilters() {
    setQuery("");
    setStatus("all");
    searchInputRef.current?.focus();
  }

  return (
    <div className={pageClass}>
      <header className={styles["runs-page__bar"]}>
        <div className={styles["runs-page__bar-inner"]}>
          <span className={styles["runs-page__mark"]} aria-hidden="true">⌁</span>
          Runforge
        </div>
      </header>
      <main className={styles["runs-page__main"]}>
        <h1 ref={headingRef} tabIndex={-1} className={styles["runs-page__title"]}>Runs</h1>
        <RunFilters
          query={query}
          status={status}
          searchInputRef={searchInputRef}
          onQueryChange={setQuery}
          onStatusChange={setStatus}
        />
        <p role="status" className={styles["runs-page__announcement"]}>
          {request.kind === "loading" ? "Loading agent runs." : request.kind === "ready" ? resultAnnouncement : ""}
        </p>
        {request.kind === "loading" && <p className={styles["runs-page__state"]}>Loading runs…</p>}
        {request.kind === "error" && (
          <div className={styles["runs-page__state"]}>
            <p role="alert" className={styles["runs-page__message"]}>Couldn’t load runs.</p>
            <button type="button" className={styles["runs-page__action"]} onClick={retry}>
              Retry
            </button>
          </div>
        )}
        {request.kind === "ready" && (
          <>
            <p className={styles["runs-page__count"]}>{countText}</p>
            {count > 0 ? <RunList runs={visibleRuns} selectedId={selectedId} onOpenRun={setSelectedId} /> : (
              <div className={styles["runs-page__state"]}>
                <p className={styles["runs-page__message"]}>No runs match your search and filters.</p>
                <button type="button" className={styles["runs-page__action"]} onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}
      </main>
      {selectedRun && <RunDetails run={selectedRun} onClose={() => setSelectedId(undefined)} />}
    </div>
  );
}
