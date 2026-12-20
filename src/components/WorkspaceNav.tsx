import { useRef } from "react";
import type { WorkspaceNavProps } from "./types/workspace-nav-props.interface";
import styles from "./WorkspaceNav.module.css";

export function WorkspaceNav({ onFindRun }: WorkspaceNavProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }

  return (
    <header className={styles["workspace-nav"]}>
      <div className={styles["workspace-nav__inner"]}>
        <a className={styles["workspace-nav__brand"]} href="#overview">
          <span className={styles["workspace-nav__mark"]} aria-hidden="true"><i /><i /><i /></span>
          Runforge
        </a>
        <nav className={styles["workspace-nav__links"]} aria-label="Workspace">
          <a href="#overview">Overview</a>
          <a className={styles["workspace-nav__current"]} href="#run-history" aria-current="page">Runs</a>
        </nav>
        <button className={styles["workspace-nav__find"]} type="button" onClick={onFindRun}>
          <span className={styles["workspace-nav__search-icon"]} aria-hidden="true" />
          Find a run
        </button>
        <details
          className={styles["workspace-nav__mobile"]}
          ref={menuRef}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.preventDefault();
            closeMenu();
            event.currentTarget.querySelector("summary")?.focus();
          }}
        >
          <summary className={styles["workspace-nav__toggle"]}>Menu</summary>
          <nav className={styles["workspace-nav__flyout"]} aria-label="Workspace">
            <a href="#overview" onClick={closeMenu}>Overview</a>
            <a className={styles["workspace-nav__current"]} href="#run-history" aria-current="page" onClick={closeMenu}>Runs</a>
            <button type="button" onClick={() => { closeMenu(); onFindRun(); }}>Find a run</button>
          </nav>
        </details>
      </div>
    </header>
  );
}
