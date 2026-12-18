import styles from './ErrorAlert.module.css';

export interface ErrorAlertProps {
  type?: 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  onDismiss?: () => void;
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary';
  }>;
}

export function ErrorAlert({
  type = 'error',
  title,
  message,
  onDismiss,
  actions,
}: ErrorAlertProps) {
  const icon = {
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  }[type];

  return (
    <div className={`${styles.alert} ${styles[type]}`}>
      <div className={styles.content}>
        <div className={styles.header}>
          <span className={styles.icon}>{icon}</span>
          <div className={styles.text}>
            {title && <div className={styles.title}>{title}</div>}
            <div className={styles.message}>{message}</div>
          </div>
        </div>

        {(actions || onDismiss) && (
          <div className={styles.actions}>
            {actions?.map((action, i) => (
              <button
                key={i}
                className={`${styles.actionButton} ${styles[action.variant || 'secondary']}`}
                onClick={action.onClick}
              >
                {action.label}
              </button>
            ))}
            {onDismiss && (
              <button className={styles.dismissButton} onClick={onDismiss}>
                ✕
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
