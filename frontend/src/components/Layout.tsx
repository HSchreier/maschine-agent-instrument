import type { ReactNode } from 'react';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
  currentPage?: 'generator' | 'expansions' | 'guide';
  onPageChange?: (page: 'generator' | 'expansions' | 'guide') => void;
}

export function Layout({ children, currentPage = 'generator', onPageChange }: LayoutProps) {
  const handleNavClick = (page: 'generator' | 'expansions' | 'guide') => {
    onPageChange?.(page);
  };

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="header-content">
          <h1 className="header-title">🎛️ MAI</h1>
          <nav className="header-nav">
            <button
              className={`nav-link ${currentPage === 'generator' ? 'active' : ''}`}
              onClick={() => handleNavClick('generator')}
            >
              Generator
            </button>
            <button
              className={`nav-link ${currentPage === 'expansions' ? 'active' : ''}`}
              onClick={() => handleNavClick('expansions')}
            >
              Expansions
            </button>
            <button
              className={`nav-link ${currentPage === 'guide' ? 'active' : ''}`}
              onClick={() => handleNavClick('guide')}
            >
              Guide
            </button>
          </nav>
        </div>
      </header>

      <main className="layout-main">
        <div className="main-container">
          {children}
        </div>
      </main>

      <footer className="layout-footer">
        <div className="footer-content">
          <p className="footer-text">
            Maschine Agent Instrument • Pattern Generation Studio
          </p>
          <p className="footer-version">v0.1.0 • Phase 2 Beta</p>
        </div>
      </footer>
    </div>
  );
}
