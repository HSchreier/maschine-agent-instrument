import { useState, useRef, useEffect } from 'react';
import styles from './ClaudeControlPanel.module.css';
import { ClaudeChat } from './ClaudeChat';
import { ClaudeInput } from './ClaudeInput';

export interface Message {
  id: string;
  role: 'user' | 'claude';
  content: string;
  timestamp: number;
}

export type ConnectionState = 'idle' | 'thinking' | 'connected' | 'error';

interface ClaudeControlPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ClaudeControlPanel({ isOpen, onClose }: ClaudeControlPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'claude',
      content: '👋 Hi! I\'m Claude. Tell me what pattern you want to create, and I\'ll help you generate it in Maschine.',
      timestamp: Date.now(),
    },
  ]);
  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [isLoading, setIsLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const conversationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  const handleSendMessage = async (prompt: string) => {
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMessage]);
    setConnectionState('thinking');
    setIsLoading(true);

    // Simulate Claude response (Phase 5D will wire actual backend)
    setTimeout(() => {
      const claudeMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'claude',
        content: 'Perfect! I\'ve generated a pattern that matches your request. It\'s ready to send to your Maschine whenever you are.',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, claudeMessage]);
      setConnectionState('connected');
      setIsLoading(false);
    }, 1500);
  };

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayActive : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <div
        ref={panelRef}
        className={`${styles.panel} ${isOpen ? styles.panelOpen : ''}`}
        role="complementary"
        aria-label="Ask Claude panel"
        aria-hidden={!isOpen}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>Ask Claude</h2>
          <div className={styles.statusBadge} data-state={connectionState}>
            <div className={styles.statusDot} />
            <span>
              {connectionState === 'idle' && 'Disconnected'}
              {connectionState === 'thinking' && 'Thinking…'}
              {connectionState === 'connected' && 'Connected'}
              {connectionState === 'error' && 'Error'}
            </span>
          </div>
          <button
            className={styles.closeButton}
            onClick={onClose}
            title="Close panel (Esc)"
            aria-label="Close Ask Claude panel"
          >
            ✕
          </button>
        </div>

        <ClaudeChat
          messages={messages}
          isLoading={isLoading}
          conversationRef={conversationRef}
        />

        <ClaudeInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          disabled={connectionState === 'error'}
        />
      </div>
    </>
  );
}
