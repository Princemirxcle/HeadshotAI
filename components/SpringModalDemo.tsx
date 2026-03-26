import React, { useState } from 'react';
import { DialRoot } from 'dialkit';
import { SpringModal } from './SpringModal';

export const SpringModalDemo: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-10 py-20">
      <div className="text-center space-y-2 max-w-sm">
        <h2 className="text-2xl font-semibold text-zinc-100 tracking-tight">
          Spring Modal
        </h2>
        <p className="text-sm text-zinc-500 leading-relaxed">
          Open the modal, then use the{' '}
          <span className="text-zinc-300 font-medium">DialKit</span> panel in
          the top-right corner to tweak the spring, overlay, and border radius
          — live.
        </p>
      </div>

      <button
        onClick={() => setIsOpen(true)}
        className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow-lg shadow-indigo-950/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      >
        Open Modal
      </button>

      <div className="flex flex-col items-center gap-1.5 text-xs text-zinc-600">
        <p>
          <span className="text-zinc-400">Spring</span> — visualDuration controls how snappy, bounce controls overshoot
        </p>
        <p>
          <span className="text-zinc-400">Overlay</span> — backdrop darkness
        </p>
        <p>
          <span className="text-zinc-400">Border Radius</span> — sharp card to pill
        </p>
        <p>
          <span className="text-zinc-400">Replay Entrance</span> — re-runs the entrance animation while the modal stays open
        </p>
      </div>

      <SpringModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Spring-Animated Modal"
      />

      {/* DialRoot renders the floating control panel */}
      <DialRoot position="top-right" defaultOpen />
    </div>
  );
};
