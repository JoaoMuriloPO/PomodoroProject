import React from "react";
import "../app.css"; // importe o CSS

export default function NumberInput({ label, value, onChange, min = 1 }) {
  return (
    <label className="number-input-label">
      <span className="number-input-text">{label}</span>
      <input
        type="number"
        min={min}
        value={value}
        onChange={(e) => onChange(Number(e.target.value || 0))}
        className="number-input-field"
      />
    </label>
  );
}
