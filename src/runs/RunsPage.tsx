import { useEffect, useState } from "react";
import { RunDetails } from "./RunDetails";
import { RunFilters } from "./RunFilters";
import { RunList } from "./RunList";
import { loadRuns } from "./mock-runs";
import { filterRuns } from "./run";
import type { Run, StatusFilter } from "./run";
import styles from "./RunsPage.module.css";

type RequestState =
  | { kind: "loading" }
  | { kind: "ready"; runs: readonly Run[] }
  | { kind: "error" };

export function RunsPage() {
  const [request, setRequest] = useState<RequestState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<string>();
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

  return (
    <div className={styles.shell} data-details={Boolean(selectedRun)}>
      <header className={styles.bar}>
        <div className={styles.barInner}>
          <span className={styles.mark} aria-hidden="true">⌁</span>
          Runforge
        </div>
      </header>
      <main className={styles.main}>
        <h1>Runs</h1>
        <RunFilters
          query={query}
          status={status}
          onQueryChange={setQuery}
          onStatusChange={setStatus}
        />
        {request.kind === "loading" && <p role="status" className={styles.state}>Loading runs…</p>}
        {request.kind === "error" && (
          <div className={styles.state}>
            <p role="alert">Couldn’t load runs.</p>
            <button type="button" className={styles.action} onClick={() => {
              setRequest({ kind: "loading" });
              setAttempt((previous) => previous + 1);
            }}>
              Retry
            </button>
          </div>
        )}
        {request.kind === "ready" && (
          <>
            <p role="status" className={styles.count}>{count} of {request.runs.length} runs</p>
            {count > 0 ? <RunList runs={visibleRuns} selectedId={selectedId} onOpenRun={setSelectedId} /> : (
              <div className={styles.state}>
                <p>No runs match your search and filters.</p>
                <button type="button" className={styles.action} onClick={() => {
                  setQuery("");
                  setStatus("all");
                }}>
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
