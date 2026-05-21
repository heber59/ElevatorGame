import React, { useEffect } from 'react';
import { useGameStore } from './store/gameStore.js';
import { ElevatorCabin } from './components/ElevatorCabin.js';
import { ControlPanel } from './components/ControlPanel.js';
import { GreedOverlay } from './components/GreedOverlay.js';
import { playSelectSound } from './utils/audioSynth.js';

export const App: React.FC = () => {
  const { initializeSocket, sessionId, state, history } = useGameStore();

  useEffect(() => {
    initializeSocket();
  }, [initializeSocket]);

  const handleSoundUnlock = () => {
    // A simple click that triggers procedural click to resume browser AudioContext
    playSelectSound();
  };

  return (
    <div 
      onClick={handleSoundUnlock}
      className="min-h-screen w-full bg-[#0a0c10] text-slate-100 flex flex-col justify-start items-center p-4 md:p-8 font-mono select-none"
    >
      {/* Immersive Background Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />

      {/* Header */}
      <header className="relative w-full max-w-[600px] text-center mb-6">
        <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-indigo-500 to-indigo-300 uppercase tracking-widest leading-none drop-shadow-md">
          E L E V A T O R
        </h1>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-2">
          Psychological Risk-Based Containment Core
        </p>
      </header>

      {/* Core game frame with embedded components */}
      <main className="w-full flex flex-col space-y-6 relative z-10">
        
        {/* Visual Cabin view inside relative frame for greed overlay containment */}
        <div className="relative w-full max-w-[600px] mx-auto">
          <ElevatorCabin />
          <GreedOverlay />
        </div>

        {/* Console dashboard controls */}
        <ControlPanel />

        {/* History Ledger / Session Stats */}
        {history.length > 0 && (
          <div className="w-full max-w-[600px] mx-auto bg-slate-950/50 p-4 rounded border border-slate-900/60 font-mono text-[10px]">
            <div className="text-slate-500 uppercase tracking-widest font-bold mb-2">CLIMB LEDGER LOGS</div>
            <div className="space-y-1 max-h-[100px] overflow-y-auto custom-scrollbar">
              {history.map((entry, index) => (
                <div key={index} className="flex justify-between border-b border-slate-950 pb-1">
                  <span className="text-slate-400">FL. {entry.floor} — {entry.pathChosen.toUpperCase()} PATH</span>
                  <span className={entry.outcomeState === 'critical' ? 'text-red-500 font-bold' : entry.multiplierChange >= 0 ? 'text-indigo-400' : 'text-orange-400'}>
                    {entry.outcomeState.toUpperCase()} ({entry.multiplierChange >= 0 ? '+' : ''}{entry.multiplierChange.toFixed(2)}x)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer Info / Session Identifiers */}
      <footer className="w-full max-w-[600px] text-center mt-auto pt-8 text-[9px] text-slate-600 font-mono">
        <div>COORDINATES: CL-792.0 // TERMINAL_ID: {sessionId}</div>
        <div className="mt-1">THE SYSTEM NEVER PROMISES RETURN ESCAPE. ENTER AT YOUR OWN COGNITIVE STRESS RISK.</div>
      </footer>
    </div>
  );
};

export default App;
