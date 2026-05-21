import React from 'react';
import { useGameStore } from '../store/gameStore.js';
import { playSelectSound } from '../utils/audioSynth.js';

export const GreedOverlay: React.FC = () => {
  const { state, betAmount, currentMultiplier, acceptGreed, rejectGreed, loading, balance } = useGameStore();

  if (state !== 'GREED_PROTOCOL') return null;

  const cost = betAmount * 0.50;
  const potentialBoost = (currentMultiplier * 1.80).toFixed(2);

  const handleAccept = () => {
    playSelectSound();
    if (balance < cost) return;
    acceptGreed();
  };

  const handleReject = () => {
    playSelectSound();
    rejectGreed();
  };

  return (
    <div className="absolute inset-0 bg-red-950/90 backdrop-blur-sm z-50 flex flex-col justify-center items-center p-6 border-2 border-red-700 rounded-lg text-mono text-red-100">
      
      {/* Terminal override effect */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-red-950/20 to-transparent scanlines opacity-60" />
      <div className="absolute inset-0 pointer-events-none crt-radial-flicker" />

      {/* Skull/Glitch Logo representation */}
      <div className="w-16 h-16 border-2 border-red-500 rounded-full flex justify-center items-center text-red-500 font-bold text-2xl animate-pulse mb-4 tracking-tighter">
        ⚠️
      </div>

      <div className="text-center space-y-4 max-w-[440px]">
        <h2 className="text-red-500 font-bold text-xl uppercase tracking-widest animate-pulse font-mono">
          THE GREED PROTOCOL IS ACTIVE
        </h2>
        
        <p className="text-xs text-red-300 leading-relaxed font-mono">
          The system's AI core has intercepted ascension coordinates. It demands an offering of <span className="font-bold text-white underline">{cost.toFixed(2)} credits</span> (50% base stake) to override containment grids.
        </p>

        {/* Tactical Deal Panel */}
        <div className="bg-black/85 p-4 rounded border border-red-800 text-left space-y-2 text-xs font-mono">
          <div className="flex justify-between">
            <span className="text-red-400/80">CURRENT MULTIPLIER:</span>
            <span className="font-bold text-red-300">{currentMultiplier.toFixed(2)}x</span>
          </div>
          <div className="flex justify-between">
            <span className="text-red-400/80">OVERRIDE MULTIPLIER:</span>
            <span className="font-bold text-emerald-400">{potentialBoost}x</span>
          </div>
          <div className="flex justify-between border-t border-red-950 pt-2 mt-2">
            <span className="text-red-400/80">BUY-IN PREMIUM:</span>
            <span className="font-bold text-white">{cost.toFixed(2)} CR</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col space-y-3 pt-2">
          <button
            onClick={handleAccept}
            disabled={loading || balance < cost}
            className="w-full bg-red-700 hover:bg-red-600 disabled:bg-red-950 disabled:opacity-40 text-white font-bold py-3 rounded border border-red-500 hover:shadow-lg hover:shadow-red-500/30 transition duration-200"
          >
            {balance < cost ? 'INSUFFICIENT BALANCE FOR UPGRADE' : 'ACCEPT PROTOCOL (+1.80x boost)'}
          </button>
          
          <button
            onClick={handleReject}
            disabled={loading}
            className="w-full bg-slate-950 hover:bg-slate-900 text-red-400 hover:text-red-300 font-bold py-2 rounded border border-slate-800 transition duration-200"
          >
            REJECT & ESCAPE TO SAFETY
          </button>
        </div>

        <div className="text-[10px] text-red-500/70 font-mono tracking-widest pt-2">
          WARNING: SYSTEM CONTAINS ZERO ESCAPE RECOVERY INSURANCE.
        </div>
      </div>
    </div>
  );
};
