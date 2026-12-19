import { useState, useCallback } from "react";

export interface ChatMessage {
  id: string;
  role: "user" | "claude";
  content: string;
  timestamp: number;
}

interface UseCludeChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (message: string) => Promise<void>;
  generatePattern: (description: string) => Promise<{
    success: boolean;
    pattern?: Record<string, unknown>;
    error?: string;
  }>;
  clearMessages: () => void;
}

// Use secure protocol; localhost HTTP is acceptable for development
const getApiBase = () => {
  const isLocalhost = window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "[::1]";
  const protocol = isLocalhost ? "http" : "https";
  return `${protocol}://127.0.0.1:8765/api/v1/claude`;
};

const API_BASE = getApiBase();

export function useClaudeChat(): UseCludeChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "claude",
      content:
        "👋 Hi! I'm Claude. Tell me what pattern you want to create, and I'll help you generate it in Maschine.",
      timestamp: Date.now(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (userMessage: string) => {
      setIsLoading(true);
      setError(null);

      try {
        // Add user message to UI immediately
        const userMsg: ChatMessage = {
          id: Date.now().toString(),
          role: "user",
          content: userMessage,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, userMsg]);

        // Convert messages to API format
        const history = messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.timestamp).toISOString(),
        }));

        // Call Claude endpoint
        const response = await fetch(`${API_BASE}/send-message`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: userMessage,
            conversation_history: history,
          }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.success && data.response) {
          const claudeMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: "claude",
            content: data.response,
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, claudeMsg]);
        } else {
          setError(data.error || "Failed to get response from Claude");
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown error";
        setError(errorMsg);
        console.error("Claude chat error:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [messages],
  );

  const generatePattern = useCallback(
    async (description: string) => {
      setIsLoading(true);
      setError(null);

      try {
        // Convert messages to API format
        const history = messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.timestamp).toISOString(),
        }));

        const response = await fetch(`${API_BASE}/generate-pattern`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            description,
            conversation_history: history,
          }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.success) {
          // Add both user request and Claude response to history
          const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: "user",
            content: description,
            timestamp: Date.now(),
          };

          const claudeMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: "claude",
            content: data.claude_response || "Pattern generated successfully!",
            timestamp: Date.now(),
          };

          setMessages((prev) => [...prev, userMsg, claudeMsg]);

          return {
            success: true,
            pattern: data.pattern,
          };
        } else {
          setError(data.error || "Failed to generate pattern");
          return {
            success: false,
            error: data.error,
          };
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown error";
        setError(errorMsg);
        console.error("Pattern generation error:", err);
        return {
          success: false,
          error: errorMsg,
        };
      } finally {
        setIsLoading(false);
      }
    },
    [messages],
  );

  const clearMessages = useCallback(() => {
    setMessages([
      {
        id: "1",
        role: "claude",
        content:
          "👋 Hi! I'm Claude. Tell me what pattern you want to create, and I'll help you generate it in Maschine.",
        timestamp: Date.now(),
      },
    ]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    generatePattern,
    clearMessages,
  };
}
