import { useState } from "react";
import styles from "./ClaudeInput.module.css";

interface ClaudeInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export function ClaudeInput({
  onSendMessage,
  isLoading,
  disabled = false,
}: ClaudeInputProps) {
  const [input, setInput] = useState("");

  const handleSend = () => {
    const trimmed = input.trim();
    if (trimmed && !isLoading && !disabled) {
      onSendMessage(trimmed);
      setInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={styles.inputArea}>
      <input
        type="text"
        className={styles.inputField}
        placeholder="Describe your pattern..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={handleKeyPress}
        disabled={isLoading || disabled}
        aria-label="Pattern description"
      />
      <button
        className={styles.sendButton}
        onClick={handleSend}
        disabled={isLoading || disabled || !input.trim()}
        title="Send message (Enter)"
        aria-label="Send message"
      >
        →
      </button>
    </div>
  );
}
