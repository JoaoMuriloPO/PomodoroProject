import React, { useState, useEffect, useMemo, useRef } from "react";
import ModeBadge from "./Components/ModeBadge";
import ProgressCircle from "./Components/ProgressCircle";
import SettingsRoot from "./Components/SettingsRoot";

// Helper: formata segundos para mm:ss
function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

// Beep simples usando Web Audio API
function useBeep() {
  const ctxRef = useRef(null);
  useEffect(() => {
    if (!ctxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) ctxRef.current = new Ctx();
    }
  }, []);

  const beep = (freq = 880, dur = 0.25) => {
    try {
      const ctx = ctxRef.current;
      if (!ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      o.connect(g);
      g.connect(ctx.destination);
      const now = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.5, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.start(now);
      o.stop(now + dur + 0.02);
    } catch (_) {}
  };
  return beep;
}

export default function App() {
  // Tema claro/escuro
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("pomodoro:theme");
    return saved
      ? saved === "dark"
      : window.matchMedia &&
          window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    localStorage.setItem("pomodoro:theme", dark ? "dark" : "light");
  }, [dark]);

  // Configurações do Pomodoro
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("pomodoro:settings");
    return saved
      ? JSON.parse(saved)
      : {
          focusMinutes: 25,
          shortBreak: 5,
          longBreak: 15,
          cyclesPerLong: 4,
        };
  });
  useEffect(
    () => localStorage.setItem("pomodoro:settings", JSON.stringify(settings)),
    [settings]
  );

  // Estados do timer
  const [isMiniTimer, setIsMiniTimer] = useState(false);
  const miniSeconds = 5 * 60;
  const [miniSecondsLeft, setMiniSecondsLeft] = useState(miniSeconds);
  const [mode, setMode] = useState("focus");
  const initialSeconds = useMemo(() => {
    if (mode === "focus") return settings.focusMinutes * 60;
    if (mode === "short") return settings.shortBreak * 60;
    return settings.longBreak * 60;
  }, [mode, settings]);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  useEffect(() => setSecondsLeft(initialSeconds), [initialSeconds]);

  // Ciclos concluídos
  const [cycles, setCycles] = useState(() =>
    Number(localStorage.getItem("pomodoro:cycles") || 0)
  );
  useEffect(
    () => localStorage.setItem("pomodoro:cycles", String(cycles)),
    [cycles]
  );

  const beep = useBeep();

  // Tick
  const [isRunning, setIsRunning] = useState(false);
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          onFinish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  // Quando termina o timer
  function onFinish() {
    beep();
    if (Notification && Notification.permission === "granted") {
      new Notification("Tempo concluído!", {
        body: mode === "focus" ? "Hora da pausa!" : "De volta ao foco!",
      });
    }

    if (mode === "focus") {
      setCycles((c) => c + 1);
      const nextIsLong = (cycles + 1) % settings.cyclesPerLong === 0;
      setMode(nextIsLong ? "long" : "short");
    } else {
      setMode("focus");
    }
    setIsRunning(false);
  }

  // Notificações
  useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") Notification.requestPermission();
  }, []);

  const progress = 1 - secondsLeft / initialSeconds;

  //MiniTimer
  useEffect(() => {
    if (!isMiniTimer) return;
    const id = setInterval(() => {
      setMiniSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          setIsMiniTimer(false); // mini timer acabou
          setSecondsLeft(initialSeconds); // reseta timer de 25 min
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isMiniTimer, initialSeconds]);

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-left">
          <h1>Pomodoro</h1>
          <ModeBadge mode={mode} />
        </div>
        <div className="header-right">
          <button onClick={() => setDark((d) => !d)} className="theme-button">
            {dark ? "🌙" : "☀️"}
          </button>
          <SettingsRoot settings={settings} setSettings={setSettings} />
        </div>
      </header>

      <main className="main">
        <div className="timer-section">
          <div className="progress-wrapper">
            {/* Mostra o progresso correto: mini timer ou timer principal */}
            <ProgressCircle
              progress={
                isMiniTimer ? 1 - miniSecondsLeft / miniSeconds : progress
              }
            />
            <div className="time-display">
              {formatTime(isMiniTimer ? miniSecondsLeft : secondsLeft)}
            </div>
          </div>

          <div className="controls">
            <button
              onClick={() => {
                if (isRunning) {
                  // Ao pausar o timer de 25 min
                  setIsRunning(false);
                  setIsMiniTimer(true); // ativa mini timer
                  setMiniSecondsLeft(miniSeconds); // reseta mini timer
                } else {
                  // Iniciar normalmente
                  setIsRunning(true);
                }
              }}
            >
              {isRunning ? "Pausar" : "Iniciar"}
            </button>

            <button
              onClick={() => {
                setIsRunning(false);
                setIsMiniTimer(false); // garante que mini timer suma
                setSecondsLeft(initialSeconds);
              }}
            >
              Resetar
            </button>
          </div>
        </div>

        <aside className="cycles-section">
          <h3>Ciclos concluídos</h3>
          <div className="cycles-count">{cycles}</div>
        </aside>
      </main>
    </div>
  );
}
