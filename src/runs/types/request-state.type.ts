import type { Run } from "./run.interface";

export type RequestState =
  | { kind: "loading" }
  | { kind: "ready"; runs: readonly Run[] }
  | { kind: "error" };
