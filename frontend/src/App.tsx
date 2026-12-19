import { useState, useEffect } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { HeaderNav } from "./components/HeaderNav";
import { HelpMenu } from "./components/HelpMenu/HelpMenu";
import { ClaudeIntegration } from "./components/ClaudeIntegration/ClaudeIntegration";
import { StatusBar } from "./components/StatusBar/StatusBar";
import { GeneratorPanel } from "./components/GeneratorPanel/GeneratorPanel";
import { PatternGrid } from "./components/PatternGrid/PatternGrid";
import { PatternInfo } from "./components/PatternInfo/PatternInfo";
import { MixerPanel } from "./components/MixerPanel/MixerPanel";
import { ExpansionBrowser, ProjectGuideViewer } from "./components";
import { SettingsPanel } from "./components/SettingsPanel";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Footer } from "./components/Footer/Footer";
import { EulaDialog } from "./components/EulaDialog/EulaDialog";
import { SendPatternButton } from "./components/SendPatternButton";
import { Toast, useToast } from "./components/Toast";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { usePatternEditor } from "./hooks/usePatternEditor";
import { useSaveLoad } from "./hooks/useSaveLoad";
import { usePlayback } from "./hooks/usePlayback";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { generateGuide } from "./services/api";
import { exportPatternToMIDI } from "./utils/midiExport";
import type { Pattern, Expansion, GuideStep } from "./types";
import "./styles/global.css";

type PageType = "generator" | "expansions" | "guide" | "settings";

export default function App() {
  const [currentPage, setCurrentPage] = useLocalStorage<PageType>(
    "current-page",
    "generator",
  );
  const [generatedPattern, setGeneratedPattern] = useState<Pattern | null>(
    null,
  );
  const [selectedExpansion, setSelectedExpansion] = useState<Expansion | null>(
    null,
  );
  const [guide, setGuide] = useState<GuideStep[] | null>(null);
  const [guideLoading, setGuideLoading] = useState(false);
  const [generatorLoading, setGeneratorLoading] = useState(false);
  const [generatorError, setGeneratorError] = useState<string | null>(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [patternName, setPatternName] = useState("");

  const toast = useToast();
  const [editorState, editorActions] = usePatternEditor(generatedPattern);
  const saveLoad = useSaveLoad();
  const playback = usePlayback(editorState.pattern);

  // Auto-save every 10 seconds if pattern is dirty
  useEffect(() => {
    if (!editorState.isDirty || !editorState.pattern) return;

    const timer = setTimeout(() => {
      saveLoad.autoSave(editorState.pattern, "Auto-save");
    }, 10000);

    return () => clearTimeout(timer);
  }, [editorState.isDirty, editorState.pattern, saveLoad]);

  const handleKeyboardShortcuts = {
    "cmd+z": editorActions.undo,
    "cmd+shift+z": editorActions.redo,
    "ctrl+z": editorActions.undo,
    "ctrl+shift+z": editorActions.redo,
    space: () => {
      if (playback.playbackState.isPlaying) {
        playback.stop();
      } else {
        playback.play();
      }
    },
    delete: editorActions.clearPattern,
    r: editorActions.randomizePattern,
    "cmd+s": () => setShowSaveDialog(true),
    "ctrl+s": () => setShowSaveDialog(true),
    escape: () => setShowSaveDialog(false),
  };

  useKeyboardShortcuts(handleKeyboardShortcuts, currentPage === "generator");

  const handleSelectExpansion = (expansion: Expansion) => {
    setSelectedExpansion(expansion);
    setCurrentPage("generator");
  };

  const handleGenerateGuide = async () => {
    if (!editorState.pattern || !selectedExpansion) {
      toast.show({
        type: "error",
        title: "❌ Cannot Generate Guide",
        message: "Please generate a pattern and select an expansion",
        duration: 4000,
      });
      return;
    }

    setGuideLoading(true);
    try {
      const result = await generateGuide({
        style: editorState.pattern.style,
        tempo: editorState.pattern.tempo,
        expansion_id: selectedExpansion.id,
        expansion_name: selectedExpansion.name,
      });
      setGuide(result);
      setCurrentPage("guide");
    } catch (err) {
      toast.show({
        type: "error",
        title: "❌ Failed to Generate Guide",
        message: err instanceof Error ? err.message : "Unknown error",
        duration: 4000,
      });
    } finally {
      setGuideLoading(false);
    }
  };

  const handleSavePattern = () => {
    if (!patternName || !editorState.pattern) return;
    saveLoad.savePattern(
      patternName,
      editorState.pattern,
      [],
      selectedExpansion?.id,
    );
    toast.show({
      type: "success",
      title: "✅ Pattern Saved",
      message: `"${patternName}" saved successfully`,
      duration: 2000,
    });
    setShowSaveDialog(false);
    setPatternName("");
  };

  const handleLoadPattern = (id: string) => {
    const saved = saveLoad.getPattern(id);
    if (saved) {
      setGeneratedPattern(saved.pattern);
      toast.show({
        type: "success",
        title: "✅ Pattern Loaded",
        message: `"${saved.name}" loaded`,
        duration: 2000,
      });
    }
  };

  return (
    <ErrorBoundary>
      <EulaDialog />
      <ClaudeIntegration />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingRight: 60,
          }}
        >
          <div style={{ flex: 1 }}>
            <HeaderNav
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          </div>
          <HelpMenu />
        </div>
        <div style={{ flex: 1, overflow: "auto" }}>
          {currentPage === "expansions" ? (
            <ExpansionBrowser onSelectExpansion={handleSelectExpansion} />
          ) : currentPage === "guide" ? (
            <ProjectGuideViewer guide={guide} />
          ) : currentPage === "settings" ? (
            <SettingsPanel />
          ) : (
            <MainLayout
              statusBar={<StatusBar />}
              leftPane={
                <GeneratorPanel
                  onPatternGenerated={(p) => {
                    setGeneratedPattern(p);
                    setGeneratorLoading(false);
                    setGeneratorError(null);
                  }}
                  onLoading={setGeneratorLoading}
                  onError={setGeneratorError}
                />
              }
              centerPane={
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                    height: "100%",
                  }}
                >
                  {generatorError && (
                    <div
                      style={{
                        padding: "12px 16px",
                        backgroundColor: "rgba(239, 68, 68, 0.1)",
                        border: "1px solid var(--color-error)",
                        borderRadius: "6px",
                        color: "var(--color-error)",
                        fontSize: "14px",
                      }}
                    >
                      ⚠️ {generatorError}
                    </div>
                  )}

                  {/* Editor Toolbar */}
                  {editorState.pattern && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        alignItems: "center",
                        paddingBottom: "8px",
                        borderBottom: "1px solid var(--color-border)",
                      }}
                    >
                      <button
                        onClick={editorActions.undo}
                        disabled={!editorActions.canUndo}
                        title="Undo (Cmd+Z)"
                        style={{
                          padding: "6px 12px",
                          background: !editorActions.canUndo
                            ? "var(--color-surface)"
                            : "linear-gradient(135deg, #EC3013, #d42a0f)",
                          color: "#fff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: !editorActions.canUndo
                            ? "not-allowed"
                            : "pointer",
                          fontSize: "12px",
                          opacity: !editorActions.canUndo ? 0.5 : 1,
                        }}
                      >
                        ↶ Undo
                      </button>
                      <button
                        onClick={editorActions.redo}
                        disabled={!editorActions.canRedo}
                        title="Redo (Cmd+Shift+Z)"
                        style={{
                          padding: "6px 12px",
                          background: !editorActions.canRedo
                            ? "var(--color-surface)"
                            : "linear-gradient(135deg, #EC3013, #d42a0f)",
                          color: "#fff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: !editorActions.canRedo
                            ? "not-allowed"
                            : "pointer",
                          fontSize: "12px",
                          opacity: !editorActions.canRedo ? 0.5 : 1,
                        }}
                      >
                        ↷ Redo
                      </button>
                      <div style={{ flex: 1 }} />
                      <button
                        onClick={() =>
                          playback.playbackState.isPlaying
                            ? playback.stop()
                            : playback.play()
                        }
                        title="Play/Pause (Space)"
                        style={{
                          padding: "6px 12px",
                          background: playback.playbackState.isPlaying
                            ? "linear-gradient(135deg, #EC3013, #d42a0f)"
                            : "var(--color-surface)",
                          color: "#fff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        {playback.playbackState.isPlaying ? "⏸ Stop" : "▶ Play"}
                      </button>
                      <button
                        onClick={editorActions.randomizePattern}
                        title="Randomize (R)"
                        style={{
                          padding: "6px 12px",
                          background: "var(--color-surface)",
                          color: "var(--color-text-primary)",
                          border: "1px solid var(--color-border)",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        🎲 Randomize
                      </button>
                      <button
                        onClick={editorActions.clearPattern}
                        title="Clear (Delete)"
                        style={{
                          padding: "6px 12px",
                          background: "var(--color-surface)",
                          color: "var(--color-text-primary)",
                          border: "1px solid var(--color-border)",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        🗑 Clear
                      </button>
                      <button
                        onClick={() => setShowSaveDialog(true)}
                        style={{
                          padding: "6px 12px",
                          background:
                            "linear-gradient(135deg, #EC3013, #d42a0f)",
                          color: "#fff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        💾 Save
                      </button>
                      <button
                        onClick={() =>
                          exportPatternToMIDI(
                            editorState.pattern,
                            "pattern.mid",
                          )
                        }
                        title="Export as MIDI (Cmd+E)"
                        style={{
                          padding: "6px 12px",
                          background: "var(--color-surface)",
                          color: "var(--color-text-primary)",
                          border: "1px solid var(--color-border)",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        📤 Export MIDI
                      </button>
                    </div>
                  )}

                  <PatternGrid
                    pattern={editorState.pattern}
                    isLoading={generatorLoading}
                    onCellChange={editorActions.setCellVelocity}
                    onClearRow={editorActions.clearRow}
                  />

                  {editorState.pattern && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "16px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          gap: "16px",
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >
                        <PatternInfo
                          pattern={editorState.pattern}
                          expansion={selectedExpansion}
                        />
                        <div
                          style={{
                            display: "flex",
                            gap: "12px",
                            marginLeft: "auto",
                          }}
                        >
                          <button
                            onClick={() => setCurrentPage("expansions")}
                            style={{
                              padding: "8px 16px",
                              backgroundColor: "var(--color-surface)",
                              color: "var(--color-text-primary)",
                              border: "1px solid var(--color-border)",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontSize: "14px",
                            }}
                          >
                            📦 Choose Expansion
                          </button>
                          {selectedExpansion && (
                            <button
                              onClick={handleGenerateGuide}
                              disabled={guideLoading}
                              style={{
                                padding: "8px 16px",
                                backgroundColor: "var(--color-surface)",
                                color: "var(--color-text-primary)",
                                border: "1px solid var(--color-border)",
                                borderRadius: "4px",
                                cursor: guideLoading
                                  ? "not-allowed"
                                  : "pointer",
                                fontSize: "14px",
                                opacity: guideLoading ? 0.6 : 1,
                              }}
                            >
                              📖{" "}
                              {guideLoading
                                ? "Generating Guide..."
                                : "Generate Guide"}
                            </button>
                          )}
                          <SendPatternButton
                            pattern={editorState.pattern}
                            expansion={selectedExpansion}
                            onSend={(success, msg) => {
                              if (success) {
                                setGeneratedPattern(null);
                              }
                              toast.show(msg);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Save Dialog */}
                  {showSaveDialog && (
                    <div
                      style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0,0,0,0.6)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1000,
                      }}
                    >
                      <div
                        style={{
                          background: "var(--color-panel)",
                          border: "1px solid var(--color-border)",
                          borderRadius: "12px",
                          padding: "24px",
                          maxWidth: "400px",
                          width: "90%",
                        }}
                      >
                        <h2 style={{ marginBottom: "16px" }}>
                          💾 Save Pattern
                        </h2>
                        <input
                          type="text"
                          placeholder="Pattern name..."
                          value={patternName}
                          onChange={(e) => setPatternName(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px 12px",
                            background: "var(--color-surface)",
                            border: "1px solid var(--color-border)",
                            borderRadius: "6px",
                            color: "var(--color-text-primary)",
                            marginBottom: "16px",
                            fontSize: "14px",
                          }}
                          autoFocus
                        />
                        <div style={{ display: "flex", gap: "10px" }}>
                          <button
                            onClick={() => setShowSaveDialog(false)}
                            style={{
                              flex: 1,
                              padding: "10px",
                              background: "var(--color-surface)",
                              color: "var(--color-text-primary)",
                              border: "1px solid var(--color-border)",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "14px",
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleSavePattern}
                            disabled={!patternName}
                            style={{
                              flex: 1,
                              padding: "10px",
                              background: patternName
                                ? "linear-gradient(135deg, #EC3013, #d42a0f)"
                                : "var(--color-surface)",
                              color: "#fff",
                              border: "none",
                              borderRadius: "6px",
                              cursor: patternName ? "pointer" : "not-allowed",
                              fontSize: "14px",
                              opacity: patternName ? 1 : 0.5,
                            }}
                          >
                            Save
                          </button>
                        </div>

                        {/* Recent Patterns */}
                        {saveLoad.getRecent(3).length > 0 && (
                          <div
                            style={{
                              marginTop: "20px",
                              paddingTop: "20px",
                              borderTop: "1px solid var(--color-border)",
                            }}
                          >
                            <div
                              style={{
                                fontSize: "12px",
                                color: "var(--color-text-secondary)",
                                marginBottom: "8px",
                              }}
                            >
                              RECENT PATTERNS
                            </div>
                            {saveLoad.getRecent(3).map((p) => (
                              <button
                                key={p.id}
                                onClick={() => handleLoadPattern(p.id)}
                                style={{
                                  display: "block",
                                  width: "100%",
                                  padding: "8px",
                                  marginBottom: "4px",
                                  background: "var(--color-surface)",
                                  border: "1px solid var(--color-border)",
                                  borderRadius: "4px",
                                  color: "var(--color-text-primary)",
                                  cursor: "pointer",
                                  textAlign: "left",
                                  fontSize: "12px",
                                }}
                              >
                                📂 {p.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              }
              rightPane={<MixerPanel isMcpAvailable={false} />}
            />
          )}
        </div>
        <Footer />
        <Toast messages={toast.messages} onDismiss={toast.dismiss} />
      </div>
    </ErrorBoundary>
  );
}
