import styles from "./HeaderNav.module.css";

type PageType = "generator" | "expansions" | "guide" | "settings";

interface HeaderNavProps {
  currentPage: PageType;
  onPageChange: (page: PageType) => void;
}

export function HeaderNav({ currentPage, onPageChange }: HeaderNavProps) {
  const pages: Array<{ id: PageType; label: string; icon: string }> = [
    { id: "generator", label: "Generator", icon: "🎛️" },
    { id: "expansions", label: "Expansions", icon: "📚" },
    { id: "guide", label: "Guide", icon: "📖" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <nav className={styles.headerNav}>
      <div className={styles.branding}>
        <img src="/favicon-32x32.png" alt="MAI Logo" className={styles.logo} />
        <div className={styles.appTitle}>
          <h1 className={styles.appName}>Maschine Agent Instrument</h1>
          <p className={styles.appSubtitle}>Hardware-Inspired Pattern Editor</p>
        </div>
      </div>
      <div className={styles.tabs}>
        {pages.map((page) => (
          <button
            key={page.id}
            className={`${styles.tab} ${currentPage === page.id ? styles.active : ""}`}
            onClick={() => onPageChange(page.id)}
          >
            <span className={styles.icon}>{page.icon}</span>
            <span className={styles.label}>{page.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
