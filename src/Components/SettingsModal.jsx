import NumberInput from "./NumberInput";
import React from "react";
import "../app.css"; // Importe o CSS

export default function SettingsModal({ isOpen, onClose, settings, onSave }) {
  const [local, setLocal] = React.useState(settings);

  React.useEffect(() => setLocal(settings), [settings, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="settings-modal-backdrop">
      <div className="settings-modal">
        <h2>Configurações</h2>
        <div className="settings-inputs">
          <NumberInput
            label="Foco (min)"
            value={local.focusMinutes}
            onChange={(v) => setLocal((s) => ({ ...s, focusMinutes: v }))}
          />
          <NumberInput
            label="Pausa curta (min)"
            value={local.shortBreak}
            onChange={(v) => setLocal((s) => ({ ...s, shortBreak: v }))}
          />
          <NumberInput
            label="Pausa longa (min)"
            value={local.longBreak}
            onChange={(v) => setLocal((s) => ({ ...s, longBreak: v }))}
          />
          <NumberInput
            label="Ciclos p/ pausa longa"
            value={local.cyclesPerLong}
            min={1}
            onChange={(v) => setLocal((s) => ({ ...s, cyclesPerLong: v }))}
          />
        </div>
        <div className="modal-buttons">
          <button className="btn-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="btn-save"
            onClick={() => {
              onSave(local);
              onClose();
            }}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
