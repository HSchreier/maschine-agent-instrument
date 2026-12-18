export function Footer() {
  return (
    <footer
      style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-surface-secondary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '12px',
        color: 'var(--color-text-secondary)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span
          style={{
            display: 'inline-block',
            padding: '2px 8px',
            backgroundColor: 'var(--color-accent)',
            color: '#fff',
            borderRadius: '4px',
            fontWeight: '600',
            fontSize: '11px',
            letterSpacing: '0.5px',
          }}
        >
          BETA
        </span>
        <span>Maschine Agent Instrument v0.1.0</span>
      </div>
      <div style={{ fontSize: '11px' }}>
        This is a beta release. Features may change. Report issues on GitHub.
      </div>
    </footer>
  );
}
