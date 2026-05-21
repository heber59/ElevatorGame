import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { FloorType } from 'shared';
import { playSelectSound } from '../utils/audioSynth.js';

export const ControlPanel: React.FC = () => {
  const {
    balance,
    betAmount,
    currentMultiplier,
    state,
    loading,
    error,
    placeBet,
    ascend,
    cashout,
    clearError
  } = useGameStore();

  const [inputBet, setInputBet] = useState<number>(50);
  const [selectedRoute, setSelectedRoute] = useState<FloorType>('standard');

  const handleBetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSelectSound();
    if (inputBet <= 0 || inputBet > balance) return;
    placeBet(inputBet);
  };

  const handleAscend = () => {
    playSelectSound();
    ascend(selectedRoute);
  };

  const handleCashout = () => {
    import('../utils/audioSynth.js').then((audio) => {
      audio.playGoldSound();
    });
    cashout();
  };

  const selectRoute = (route: FloorType) => {
    playSelectSound();
    setSelectedRoute(route);
  };

  const presets = [10, 50, 100, 250, 500];

  const calculatedCashout = (betAmount * currentMultiplier).toFixed(2);
  const isPlaying = state === 'BETTING' || state === 'RESULT';

  return (
    <div className="w-full max-w-[600px] mx-auto bg-slate-900/60 backdrop-blur-md p-6 rounded-lg border border-slate-800 shadow-xl font-mono text-slate-300">
      
      {/* Wallet HUD */}
      <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-800">
        <div>
          <span className="text-[10px] text-slate-500 uppercase tracking-widest block">Wallet Balance</span>
          <span className="text-xl font-bold text-emerald-400 font-mono">{balance.toFixed(2)} CR</span>
        </div>
        {betAmount > 0 && (
          <div className="text-right">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest block">Active Stake</span>
            <span className="text-lg font-bold text-indigo-400">{betAmount} CR</span>
          </div>
        )}
      </div>

      {/* Error Message banner */}
      {error && (
        <div className="bg-red-950/60 border border-red-800 p-3 mb-4 rounded flex justify-between items-center text-xs text-red-400">
          <span>{error}</span>
          <button onClick={clearError} className="font-bold hover:text-white px-2 py-0.5">✕</button>
        </div>
      )}

      {/* State 1: BET PLACEMENT */}
      {state === 'IDLE' && (
        <form onSubmit={handleBetSubmit} className="space-y-4">
          <div className="text-center py-2 text-indigo-400 text-xs uppercase tracking-widest font-bold">
            ⚡ Ready for entry. Place your credits. ⚡
          </div>
          
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] text-slate-500 uppercase tracking-wider">Bet Amount (CR)</label>
            <div className="flex space-x-2">
              <input
                type="number"
                min="1"
                max={balance}
                value={inputBet}
                onChange={(e) => setInputBet(Math.min(balance, Math.max(1, parseInt(e.target.value) || 0)))}
                className="flex-1 bg-black border border-slate-800 px-4 py-2 rounded font-mono font-bold text-indigo-300 focus:outline-none focus:border-indigo-600 text-center"
              />
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex justify-between gap-2">
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => { playSelectSound(); setInputBet(Math.min(balance, p)); }}
                disabled={p > balance}
                className="flex-1 bg-slate-950 border border-slate-800 hover:border-indigo-700 disabled:opacity-40 disabled:hover:border-slate-800 px-2 py-1.5 rounded text-xs transition duration-200"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || balance <= 0}
            className="w-full bg-indigo-700 hover:bg-indigo-600 active:bg-indigo-800 text-white font-bold py-3 rounded border border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/20 transition duration-200 disabled:opacity-50 disabled:hover:bg-indigo-700"
          >
            {loading ? 'CALIBRATING...' : 'LOCK BET & ENTER CABIN'}
          </button>
        </form>
      )}

      {/* State 2: ASCENSION & PILOTING */}
      {isPlaying && (
        <div className="space-y-6">
          {/* Multiplier HUD */}
          <div className="grid grid-cols-2 gap-4 text-center bg-black/40 p-4 rounded border border-slate-800">
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Multiplier</span>
              <span className="text-3xl font-extrabold text-indigo-400">{currentMultiplier.toFixed(2)}x</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Current Cashout</span>
              <span className="text-3xl font-extrabold text-emerald-400">{calculatedCashout} CR</span>
            </div>
          </div>

          {/* Route Cards */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Ascension Path Selector</span>
            <div className="grid grid-cols-3 gap-3">
              {/* Safe Route */}
              <button
                type="button"
                onClick={() => selectRoute('safe')}
                className={`p-3 rounded border text-left flex flex-col transition duration-200 relative overflow-hidden ${
                  selectedRoute === 'safe'
                    ? 'bg-indigo-950/20 border-indigo-500 text-white shadow-md shadow-indigo-500/5'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] uppercase font-bold text-emerald-400">Safe Route</span>
                <span className="text-[9px] text-slate-400 mt-1">98% Survival</span>
                <span className="text-[9px] text-slate-500 mt-auto">Low Volatility</span>
              </button>

              {/* Standard Floor */}
              <button
                type="button"
                onClick={() => selectRoute('standard')}
                className={`p-3 rounded border text-left flex flex-col transition duration-200 relative overflow-hidden ${
                  selectedRoute === 'standard'
                    ? 'bg-indigo-950/20 border-indigo-500 text-white shadow-md shadow-indigo-500/5'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] uppercase font-bold text-indigo-400">Standard</span>
                <span className="text-[9px] text-slate-400 mt-1">95% Survival</span>
                <span className="text-[9px] text-slate-500 mt-auto">Medium Volatility</span>
              </button>

              {/* Aggressive Floor */}
              <button
                type="button"
                onClick={() => selectRoute('aggressive')}
                className={`p-3 rounded border text-left flex flex-col transition duration-200 relative overflow-hidden ${
                  selectedRoute === 'aggressive'
                    ? 'bg-indigo-950/20 border-indigo-500 text-white shadow-md shadow-indigo-500/5'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] uppercase font-bold text-red-500">Aggressive</span>
                <span className="text-[9px] text-slate-400 mt-1">85% Survival</span>
                <span className="text-[9px] text-red-400/70 font-semibold mt-0.5">+40% Stake Fee</span>
                <span className="text-[9px] text-slate-500 mt-auto">Extreme Volatility</span>
              </button>
            </div>
          </div>

          {/* Action triggers */}
          <div className="flex gap-4">
            <button
              onClick={handleCashout}
              disabled={loading || currentMultiplier <= 1.0}
              className="flex-1 bg-emerald-800 hover:bg-emerald-700 active:bg-emerald-950 text-white font-bold py-3 rounded border border-emerald-500/20 shadow-lg shadow-emerald-900/10 transition duration-200 disabled:opacity-40"
            >
              CASH OUT
            </button>
            
            <button
              onClick={handleAscend}
              disabled={loading}
              className="flex-1 bg-indigo-700 hover:bg-indigo-600 active:bg-indigo-800 text-white font-bold py-3 rounded border border-indigo-500/30 shadow-lg shadow-indigo-500/25 transition duration-200"
            >
              {loading ? 'ASCENDING...' : 'ASCEND FLOOR'}
            </button>
          </div>
        </div>
      )}

      {/* State 3: GAME OVER / LOSS PLUNGE */}
      {state === 'GAME_OVER' && (
        <div className="space-y-4 text-center">
          <div className="text-red-500 font-bold text-lg animate-pulse uppercase tracking-wider">
            🚨 STRUCTURAL OVERLOAD: CRITICAL PLUNGE 🚨
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-mono">
            The elevator suffered system pressure failure. The accumulated winnings pool plunged back to floor zero and was entirely vaporized.
          </p>
          <button
            onClick={() => { playSelectSound(); useGameStore.setState({ state: 'IDLE' }); }}
            className="w-full bg-red-900 hover:bg-red-800 text-white font-bold py-3 rounded border border-red-700 transition duration-200"
          >
            DISMISS ALARM & RE-ENTER LOBBY
          </button>
        </div>
      )}
    </div>
  );
};
