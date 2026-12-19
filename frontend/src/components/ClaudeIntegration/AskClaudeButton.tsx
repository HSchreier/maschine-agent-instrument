import styles from "./AskClaudeButton.module.css";

interface AskClaudeButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function AskClaudeButton({
  onClick,
  disabled = false,
}: AskClaudeButtonProps) {
  return (
    <button
      className={styles.button}
      onClick={onClick}
      disabled={disabled}
      title="Ask Claude for help (Alt+K)"
      aria-label="Ask Claude"
      aria-expanded={false}
    >
      ?
    </button>
  );
}
