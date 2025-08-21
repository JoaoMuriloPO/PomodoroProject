import SettingsModal from "./SettingsModal";
import React from "react";
import "../app.css"; // importe o CSS

export default function SettingsRoot({ settings, setSettings }) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="settings-button"
        title="Configurações"
      >
        ⚙️
      </button>
      <SettingsModal
        isOpen={open}
        onClose={() => setOpen(false)}
        settings={settings}
        onSave={(s) => setSettings(s)}
      />
    </>
  );
}
