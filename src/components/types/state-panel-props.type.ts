export type StatePanelProps = { message: string } & (
  | { kind: "loading" }
  | {
    kind: "error" | "empty";
    actionLabel: string;
    onAction: () => void;
  }
);
