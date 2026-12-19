import { useState, useEffect, useCallback } from "react";
import { Button, Stack } from "./common";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { GuideStep } from "../types";
import "./ProjectGuideViewer.css";

interface ProjectGuideViewerProps {
  guide?: GuideStep[] | null;
}

interface StepDisplay extends GuideStep {
  tips?: string[];
  description?: string;
}

const generatePlaceholderSteps = (): StepDisplay[] => [
  {
    step_number: 1,
    title: "Create Your First Pattern",
    content:
      "Start by using the Pattern Generator to create your first drum pattern.",
    action: "Go to Generator",
    details: { style: "techno", tempo: "128" },
    description:
      "Start by using the Pattern Generator to create your first drum pattern.",
    tips: [
      "Choose a style (Techno, House, etc.)",
      "Set your desired BPM",
      "Enter a unique seed name",
    ],
  },
  {
    step_number: 2,
    title: "Explore Expansions",
    content:
      "Browse the library of 114+ Maschine expansions to find sounds you love.",
    action: "Browse Library",
    details: { type: "expansions" },
    description:
      "Browse the library of 114+ Maschine expansions to find sounds you love.",
    tips: [
      "Search by genre or mood",
      "Add favorites for quick access",
      "Check installation status",
    ],
  },
  {
    step_number: 3,
    title: "Understand the Grid",
    content: "Learn how the 8×16 drum grid works in pattern generation.",
    action: "View Grid Guide",
    details: { rows: "8", columns: "16" },
    description: "Learn how the 8×16 drum grid works in pattern generation.",
    tips: [
      "8 rows = 8 drum sounds",
      "16 columns = 16 steps per bar",
      "Each cell = on/off note",
    ],
  },
  {
    step_number: 4,
    title: "Customize Your Sound",
    content:
      "Adjust patterns using different instruments and expansion sounds.",
    action: "View Instruments",
    details: { instruments: "50+" },
    description:
      "Adjust patterns using different instruments and expansion sounds.",
    tips: [
      "Browse 50+ built-in instruments",
      "Layer with expansion sounds",
      "Preview before exporting",
    ],
  },
  {
    step_number: 5,
    title: "Export & Save",
    content: "Save your patterns as JSON files for use in other projects.",
    action: "Download Pattern",
    details: { format: "json" },
    description: "Save your patterns as JSON files for use in other projects.",
    tips: [
      "Export maintains seed for reproduction",
      "Share patterns with other users",
      "Version your work",
    ],
  },
  {
    step_number: 6,
    title: "Create Projects",
    content: "Build complete drum tracks by combining multiple patterns.",
    action: "Create Project",
    details: { mode: "advanced" },
    description: "Build complete drum tracks by combining multiple patterns.",
    tips: [
      "Chain patterns together",
      "Set pattern transitions",
      "Build entire arrangements",
    ],
  },
];

export function ProjectGuideViewer({
  guide: initialGuide,
}: ProjectGuideViewerProps) {
  const [steps, setSteps] = useState<StepDisplay[]>([]);
  const [currentStep, setCurrentStep] = useLocalStorage<number>(
    "guide-step",
    0,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useLocalStorage<boolean[]>(
    "guide-completed",
    [],
  );

  const loadGuide = useCallback(async () => {
    setIsLoading(true);
    try {
      // Use provided guide or generate placeholder
      const steps =
        initialGuide && initialGuide.length > 0
          ? (initialGuide as StepDisplay[])
          : generatePlaceholderSteps();
      setSteps(steps);
      setCurrentStep(0);
      if (completed.length === 0) {
        setCompleted(new Array(steps.length).fill(false));
      }
      setError(null);
    } catch (err) {
      setError(
        `Failed to load guide: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    } finally {
      setIsLoading(false);
    }
  }, [initialGuide, completed, setCompleted, setCurrentStep]);

  useEffect(() => {
    loadGuide();
  }, [initialGuide]);

  const toggleCompleted = (index: number) => {
    setCompleted((prev) => {
      const updated = [...prev];
      updated[index] = !updated[index];
      return updated;
    });
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleJump = (index: number) => {
    setCurrentStep(index);
  };

  if (isLoading) {
    return (
      <div className="guide">
        <div className="guide-loading">
          <span className="spinner">⏳</span>
          <p>Loading guide...</p>
        </div>
      </div>
    );
  }

  const step = steps[currentStep];
  if (!step) return null;

  const progress = ((currentStep + 1) / steps.length) * 100;
  const completedCount = completed.filter(Boolean).length;

  return (
    <div className="guide">
      <div className="guide-header">
        <h2>🎓 Getting Started Guide</h2>
        <p>
          {completedCount} of {steps.length} steps completed
        </p>
      </div>

      <div className="guide-progress">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-text">
          {currentStep + 1} of {steps.length}
        </span>
      </div>

      <div className="guide-content">
        <div className="step-header">
          <h3>{step.title}</h3>
          <span className="step-number">Step {step.step_number}</span>
        </div>

        <p className="step-description">{step.description || step.content}</p>

        {step.tips && step.tips.length > 0 && (
          <div className="step-tips">
            <h4>💡 Tips:</h4>
            <ul>
              {step.tips.map((tip: string, idx: number) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

        {step.action && (
          <Button variant="primary" size="lg" className="step-action">
            {step.action} →
          </Button>
        )}
      </div>

      <div className="guide-navigation">
        <div className="nav-steps">
          {steps.map((s: StepDisplay, idx: number) => (
            <button
              key={idx}
              className={`step-dot ${idx === currentStep ? "active" : ""} ${completed[idx] ? "completed" : ""}`}
              onClick={() => handleJump(idx)}
              aria-label={`Go to step ${s.step_number}`}
              title={s.title}
            >
              {completed[idx] ? "✓" : s.step_number}
            </button>
          ))}
        </div>

        <Stack direction="row" gap="md" justify="center">
          <Button
            variant="secondary"
            onClick={handlePrev}
            disabled={currentStep === 0}
          >
            ← Back
          </Button>

          <Button
            variant={completed[currentStep] ? "primary" : "secondary"}
            onClick={() => toggleCompleted(currentStep)}
          >
            {completed[currentStep] ? "✓ Done" : "Mark Done"}
          </Button>

          <Button
            variant="secondary"
            onClick={handleNext}
            disabled={currentStep === steps.length - 1}
          >
            Next →
          </Button>
        </Stack>
      </div>

      {error && (
        <div className="guide-error">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}
