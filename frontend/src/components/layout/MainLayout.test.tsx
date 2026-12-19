import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MainLayout } from "./MainLayout";

// Mock useWindowSize
vi.mock("../../hooks/useWindowSize", () => ({
  useWindowSize: vi.fn(() => ({
    width: 1400,
    height: 800,
    isMobile: false,
    isTablet: false,
    isDesktop: true,
  })),
}));

describe("MainLayout", () => {
  const mockStatusBar = <div data-testid="status-bar">Status Bar</div>;
  const mockLeftPane = <div data-testid="left-pane">Left Pane</div>;
  const mockCenterPane = <div data-testid="center-pane">Center Pane</div>;
  const mockRightPane = <div data-testid="right-pane">Right Pane</div>;

  it("renders all panes on desktop", () => {
    render(
      <MainLayout
        statusBar={mockStatusBar}
        leftPane={mockLeftPane}
        centerPane={mockCenterPane}
        rightPane={mockRightPane}
      />,
    );

    expect(screen.getByTestId("status-bar")).toBeInTheDocument();
    expect(screen.getByTestId("left-pane")).toBeInTheDocument();
    expect(screen.getByTestId("center-pane")).toBeInTheDocument();
    expect(screen.getByTestId("right-pane")).toBeInTheDocument();
  });

  it("renders without right pane when not provided", () => {
    render(
      <MainLayout
        statusBar={mockStatusBar}
        leftPane={mockLeftPane}
        centerPane={mockCenterPane}
      />,
    );

    expect(screen.getByTestId("status-bar")).toBeInTheDocument();
    expect(screen.getByTestId("left-pane")).toBeInTheDocument();
    expect(screen.getByTestId("center-pane")).toBeInTheDocument();
    expect(screen.queryByTestId("right-pane")).not.toBeInTheDocument();
  });

  it("always renders status bar", () => {
    render(
      <MainLayout
        statusBar={mockStatusBar}
        leftPane={mockLeftPane}
        centerPane={mockCenterPane}
      />,
    );

    expect(screen.getByTestId("status-bar")).toBeInTheDocument();
  });

  it("renders center pane as primary content", () => {
    render(
      <MainLayout
        statusBar={mockStatusBar}
        leftPane={mockLeftPane}
        centerPane={mockCenterPane}
        rightPane={mockRightPane}
      />,
    );

    expect(screen.getByTestId("center-pane")).toBeInTheDocument();
  });
});
