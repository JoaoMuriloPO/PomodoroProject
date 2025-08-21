export default function ModeBadge({ mode }) {
  const label =
    mode === "focus"
      ? "Foco"
      : mode === "short"
      ? "Pausa Curta"
      : "Pausa Longa";
  const colorClass =
    mode === "focus" ? "focus" : mode === "short" ? "short" : "long";

  return <span className={`mode-badge ${colorClass}`}>{label}</span>;
}
