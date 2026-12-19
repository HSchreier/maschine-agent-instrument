import { useState } from "react";
import type { ReactNode } from "react";
import { useWindowSize } from "../../hooks/useWindowSize";
import styles from "./MainLayout.module.css";

export interface MainLayoutProps {
  statusBar: ReactNode;
  leftPane: ReactNode;
  centerPane: ReactNode;
  rightPane?: ReactNode;
}

export function MainLayout({
  statusBar,
  leftPane,
  centerPane,
  rightPane,
}: MainLayoutProps) {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const isTablet = width < 1024;

  // Mobile tab state
  const [activeMobileTab, setActiveMobileTab] = useState<
    "left" | "center" | "right"
  >("center");

  return (
    <div className={styles.mainLayout}>
      {/* Status Bar */}
      <div className={styles.statusBar}>{statusBar}</div>

      {/* Main Content */}
      {!isMobile ? (
        // Desktop & Tablet: Traditional panes
        <div className={styles.layoutContent}>
          {/* Left Pane */}
          <div className={styles.paneLeft}>{leftPane}</div>

          {/* Center Pane */}
          <div className={styles.paneCenter}>{centerPane}</div>

          {/* Right Pane (hidden on tablet) */}
          {rightPane && !isTablet && (
            <div className={styles.paneRight}>{rightPane}</div>
          )}
        </div>
      ) : (
        // Mobile: Tabbed interface
        <>
          <div className={styles.mobileTabs}>
            <button
              className={`${styles.mobileTab} ${activeMobileTab === "left" ? styles.active : ""}`}
              onClick={() => setActiveMobileTab("left")}
            >
              Controls
            </button>
            <button
              className={`${styles.mobileTab} ${activeMobileTab === "center" ? styles.active : ""}`}
              onClick={() => setActiveMobileTab("center")}
            >
              Grid
            </button>
            {rightPane && (
              <button
                className={`${styles.mobileTab} ${activeMobileTab === "right" ? styles.active : ""}`}
                onClick={() => setActiveMobileTab("right")}
              >
                Mixer
              </button>
            )}
          </div>

          <div className={styles.mobileContent}>
            {activeMobileTab === "left" && (
              <div className={styles.pane}>{leftPane}</div>
            )}
            {activeMobileTab === "center" && (
              <div className={styles.pane}>{centerPane}</div>
            )}
            {activeMobileTab === "right" && rightPane && (
              <div className={styles.pane}>{rightPane}</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
