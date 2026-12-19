import { useState } from 'react';
import styles from './HelpMenu.module.css';

export function HelpMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const helpLinks = [
    {
      icon: '🚀',
      label: 'Getting Started',
      description: '5-minute intro to the app',
      url: 'https://github.com/HSchreier/maschine-agent-instrument/blob/dev/docs/GETTING_STARTED_MASCHINE.md',
      target: '_blank',
    },
    {
      icon: '📖',
      label: 'Comprehensive How-To',
      description: 'Detailed explanation of all features',
      url: 'https://github.com/HSchreier/maschine-agent-instrument/blob/dev/docs/COMPREHENSIVE_HOW_TO_GUIDE.md',
      target: '_blank',
    },
    {
      icon: '📋',
      label: 'User Manual',
      description: 'Goal-oriented "I want to do X" guide',
      url: 'https://github.com/HSchreier/maschine-agent-instrument/blob/dev/USER_MANUAL.md',
      target: '_blank',
    },
    {
      icon: '🎵',
      label: 'Library & Workflow',
      description: 'Complete guide to 114 expansions',
      url: 'https://github.com/HSchreier/maschine-agent-instrument/blob/dev/docs/LIBRARY_AND_WORKFLOW.md',
      target: '_blank',
    },
    {
      icon: '🆘',
      label: 'Troubleshooting',
      description: 'Solutions for common issues',
      url: 'https://github.com/HSchreier/maschine-agent-instrument/blob/dev/docs/TROUBLESHOOTING.md',
      target: '_blank',
    },
    {
      icon: '🐛',
      label: 'Report a Bug',
      description: 'Found something broken?',
      url: 'https://github.com/HSchreier/maschine-agent-instrument/issues/new?template=bug.md',
      target: '_blank',
    },
    {
      icon: '💬',
      label: 'Ask a Question',
      description: 'Start a discussion',
      url: 'https://github.com/HSchreier/maschine-agent-instrument/discussions',
      target: '_blank',
    },
  ];

  return (
    <div className={styles.container}>
      <button
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        title="Help & Documentation"
        aria-label="Help menu"
        aria-expanded={isOpen}
      >
        ?
      </button>

      {isOpen && (
        <div className={styles.menu} role="menu">
          <div className={styles.header}>
            <h3>Need Help?</h3>
            <p>Select a guide or report an issue</p>
          </div>

          <div className={styles.links}>
            {helpLinks.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target={link.target}
                rel="noopener noreferrer"
                className={styles.link}
                role="menuitem"
              >
                <div className={styles.icon}>{link.icon}</div>
                <div className={styles.content}>
                  <div className={styles.label}>{link.label}</div>
                  <div className={styles.description}>{link.description}</div>
                </div>
                <div className={styles.arrow}>→</div>
              </a>
            ))}
          </div>

          <div className={styles.footer}>
            <p>All documentation is available on GitHub</p>
            <p>Join us: <a href="https://github.com/HSchreier/maschine-agent-instrument" target="_blank" rel="noopener noreferrer">GitHub Repository</a></p>
          </div>
        </div>
      )}
    </div>
  );
}
