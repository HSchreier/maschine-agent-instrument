import type { HTMLAttributes, ReactNode } from "react";
import "./Grid.css";

interface GridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: number | "auto";
  gap?: "xs" | "sm" | "md" | "lg" | "xl";
  children: ReactNode;
}

export function Grid({
  columns = "auto",
  gap = "md",
  className = "",
  ...props
}: GridProps) {
  const gridClass =
    `grid grid--cols-${columns} grid--gap-${gap} ${className}`.trim();

  return <div className={gridClass} {...props} />;
}

interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: "row" | "column";
  gap?: "xs" | "sm" | "md" | "lg" | "xl";
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between" | "around";
  children: ReactNode;
}

export function Stack({
  direction = "column",
  gap = "md",
  align = "stretch",
  justify = "start",
  className = "",
  ...props
}: StackProps) {
  const stackClass =
    `stack stack--${direction} stack--gap-${gap} stack--align-${align} stack--justify-${justify} ${className}`.trim();

  return <div className={stackClass} {...props} />;
}
