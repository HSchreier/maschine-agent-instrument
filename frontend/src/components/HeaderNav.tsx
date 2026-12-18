import styles from './HeaderNav.module.css';

type PageType = 'generator' | 'expansions' | 'guide' | 'settings';

interface HeaderNavProps {
  currentPage: PageType;
  onPageChange: (page: PageType) => void;
}

export function HeaderNav({ currentPage, onPageChange }: HeaderNavProps) {

  const pages: Array<{ id: PageType; label: string; icon: string }> = [
    { id: 'generator', label: 'Generator', icon: '🎛️' },
    { id: 'expansions', label: 'Expansions', icon: '📚' },
    { id: 'guide', label: 'Guide', icon: '📖' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <nav className={styles.headerNav}>
      <div className={styles.tabs}>
        {pages.map(page => (
          <button
            key={page.id}
            className={`${styles.tab} ${currentPage === page.id ? styles.active : ''}`}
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
