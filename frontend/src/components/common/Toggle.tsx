import type { InputHTMLAttributes } from 'react';
import './Toggle.css';

interface ToggleProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  onLabel?: string;
  offLabel?: string;
}

export function Toggle({
  label,
  onLabel = 'On',
  offLabel = 'Off',
  checked,
  onChange,
  ...props
}: ToggleProps) {
  return (
    <div className="toggle-wrapper">
      {label && <label className="toggle-label">{label}</label>}
      <div className="toggle-container">
        <input
          type="checkbox"
          className="toggle-input"
          checked={checked}
          onChange={onChange}
          {...props}
        />
        <div className="toggle-background" />
        <div className="toggle-circle" />
        <span className="toggle-text">{checked ? onLabel : offLabel}</span>
      </div>
    </div>
  );
}
