import styles from "./WorkspaceHeader.module.css";

export function WorkspaceHeader() {
  return (
    <header className={styles["workspace-header"]}>
      <div className={styles["workspace-header__bar"]}>
        <span className={styles["workspace-header__mark"]} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        Runforge
      </div>
    </header>
  );
}
