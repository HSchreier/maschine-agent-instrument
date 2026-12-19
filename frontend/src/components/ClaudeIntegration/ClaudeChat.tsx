import type { RefObject } from "react";
import styles from "./ClaudeChat.module.css";
import type { ChatMessage } from "../../hooks/useClaudeChat";

interface ClaudeChatProps {
  messages: ChatMessage[];
  isLoading: boolean;
  conversationRef: RefObject<HTMLDivElement | null>;
}

export function ClaudeChat({
  messages,
  isLoading,
  conversationRef,
}: ClaudeChatProps) {
  return (
    <div className={styles.conversation} ref={conversationRef}>
      {messages.map((message) => (
        <div
          key={message.id}
          className={`${styles.message} ${styles[message.role]}`}
        >
          <div className={styles.messageContent}>{message.content}</div>
        </div>
      ))}

      {isLoading && (
        <div className={`${styles.message} ${styles.claude}`}>
          <div className={styles.thinking}>
            <div className={styles.dot} />
            <div className={styles.dot} />
            <div className={styles.dot} />
          </div>
        </div>
      )}
    </div>
  );
}
