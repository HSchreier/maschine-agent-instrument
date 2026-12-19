import { useState, useEffect } from "react";
import { AskClaudeButton } from "./AskClaudeButton";
import { ClaudeControlPanel } from "./ClaudeControlPanel";

export function ClaudeIntegration() {
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsPanelOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <AskClaudeButton
        onClick={() => setIsPanelOpen(true)}
        disabled={isPanelOpen}
      />
      <ClaudeControlPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
      />
    </>
  );
}
