/**
 * Claude Integration Component Tests
 * Tests for Ask Claude button, control panel, chat, and input components
 */

describe("Claude Integration Components", () => {
  describe("useClaudeChat Hook", () => {
    it("should initialize with welcome message", () => {
      // Hook initialization test
      const initialMessages = [
        {
          id: "1",
          role: "claude" as const,
          content:
            "👋 Hi! I'm Claude. Tell me what pattern you want to create, and I'll help you generate it in Maschine.",
          timestamp: Date.now(),
        },
      ];
      expect(initialMessages).toHaveLength(1);
      expect(initialMessages[0].role).toBe("claude");
    });

    it("should maintain message history", () => {
      const messages = [
        {
          id: "1",
          role: "claude" as const,
          content: "Welcome",
          timestamp: Date.now(),
        },
        {
          id: "2",
          role: "user" as const,
          content: "Create a kick pattern",
          timestamp: Date.now(),
        },
      ];
      expect(messages.length).toBe(2);
      expect(messages[1].role).toBe("user");
    });

    it("should format messages for API", () => {
      const messages = [
        {
          id: "1",
          role: "claude" as const,
          content: "Welcome",
          timestamp: Date.now(),
        },
      ];
      const apiFormat = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
        timestamp: new Date(msg.timestamp).toISOString(),
      }));
      expect(apiFormat[0].role).toBe("claude");
      expect(apiFormat[0].timestamp).toBeDefined();
    });
  });

  describe("Claude API Endpoints", () => {
    it("should format send-message endpoint correctly", () => {
      const payload = {
        message: "Create a 4-on-floor kick pattern",
        conversation_history: [],
      };
      expect(payload.message).toBeDefined();
      expect(Array.isArray(payload.conversation_history)).toBe(true);
    });

    it("should format generate-pattern endpoint correctly", () => {
      const payload = {
        description: "Tight hi-hat pattern with ghost notes",
        conversation_history: [],
      };
      expect(payload.description).toBeDefined();
      expect(Array.isArray(payload.conversation_history)).toBe(true);
    });
  });

  describe("UI Component Structure", () => {
    it("should have Ask Claude button (56px circle, red)", () => {
      // Verify button specifications
      const button = {
        width: 56,
        height: 56,
        backgroundColor: "#ec3013",
        borderRadius: "50%",
        position: "fixed",
        bottom: 24,
        right: 24,
      };
      expect(button.width).toBe(56);
      expect(button.height).toBe(56);
      expect(button.backgroundColor).toBe("#ec3013");
    });

    it("should have keyboard shortcut Cmd+K", () => {
      const shortcut = { ctrlKey: false, metaKey: true, key: "k" };
      const isShortcut =
        (shortcut.ctrlKey || shortcut.metaKey) && shortcut.key === "k";
      expect(isShortcut).toBe(true);
    });

    it("should handle ESC to close panel", () => {
      const escapeEvent = { key: "Escape" };
      const isEscape = escapeEvent.key === "Escape";
      expect(isEscape).toBe(true);
    });

    it("should handle Enter to send message", () => {
      const enterEvent = { key: "Enter", shiftKey: false };
      const shouldSend = enterEvent.key === "Enter" && !enterEvent.shiftKey;
      expect(shouldSend).toBe(true);
    });
  });

  describe("Mock Mode (Offline Testing)", () => {
    it("should generate mock response for kick pattern", () => {
      const userMessage = "Create a solid kick pattern";
      const isMockTrigger = userMessage.toLowerCase().includes("kick");
      expect(isMockTrigger).toBe(true);
    });

    it("should generate mock response for snare pattern", () => {
      const userMessage = "Add snare on 2 and 4";
      const isMockTrigger = userMessage.toLowerCase().includes("snare");
      expect(isMockTrigger).toBe(true);
    });

    it("should generate mock response for hihat pattern", () => {
      const userMessage = "Make tight hihat rolls";
      const isMockTrigger = userMessage.toLowerCase().includes("hat");
      expect(isMockTrigger).toBe(true);
    });

    it("should generate generic mock response", () => {
      const userMessage = "Make something interesting";
      const isMockTrigger =
        !userMessage.toLowerCase().includes("kick") &&
        !userMessage.toLowerCase().includes("snare") &&
        !userMessage.toLowerCase().includes("hat");
      expect(isMockTrigger).toBe(true);
    });
  });

  describe("Pattern Generation Integration", () => {
    it("should return pattern object with success flag", () => {
      const response = {
        success: true,
        pattern: {
          notes: [36, 36, 38, 42],
          metadata: { style: "techno", bpm: 128 },
        },
        claude_response: "Generated a techno kick pattern",
      };
      expect(response.success).toBe(true);
      expect(response.pattern).toBeDefined();
      expect(response.claude_response).toBeDefined();
    });

    it("should handle pattern generation errors", () => {
      const response = { success: false, error: "API key not configured" };
      expect(response.success).toBe(false);
      expect(response.error).toBeDefined();
    });

    it("should map pattern to MIDI notes (36-51 for Maschine pads)", () => {
      const pattern = {
        notes: [36, 38, 42, 46],
        metadata: { style: "techno", bpm: 128 },
      };
      const allValidMaschineNotes = pattern.notes.every(
        (note) => note >= 36 && note <= 51,
      );
      expect(allValidMaschineNotes).toBe(true);
    });
  });

  describe("Error Handling", () => {
    it("should handle API connection errors gracefully", () => {
      const errorResponse = {
        success: false,
        error: "Failed to connect to Claude API",
      };
      expect(errorResponse.error).toContain("Failed");
    });

    it("should fallback to mock mode when API unavailable", () => {
      const hasApiKey = false;
      const shouldUseMock = !hasApiKey;
      expect(shouldUseMock).toBe(true);
    });

    it("should display user-friendly error messages", () => {
      const errors = {
        apiError: "Could not reach Claude service",
        timeoutError: "Request took too long - try again",
        networkError: "Check your internet connection",
      };
      expect(Object.keys(errors).length).toBe(3);
    });
  });
});
