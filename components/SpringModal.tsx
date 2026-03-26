import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useDialKit } from 'dialkit';
import type { SpringConfig } from 'dialkit';
import 'dialkit/styles.css';
import { XMarkIcon } from './Icons';

const DIAL_CONFIG = {
  spring: { type: 'spring' as const, visualDuration: 0.5, bounce: 0.25 },
  overlayOpacity: [0.3, 1, 0.05] as [number, number, number],
  borderRadius: [0, 48, 2] as [number, number, number],
  replay: { type: 'action' as const, label: 'Replay Entrance' },
};

export interface SpringModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
}

export const SpringModal: React.FC<SpringModalProps> = ({
  isOpen,
  onClose,
  title = 'Spring Modal',
  children,
}) => {
  const [animKey, setAnimKey] = useState(0);

  const dials = useDialKit('Spring Modal', DIAL_CONFIG, {
    onAction: () => setAnimKey((k) => k + 1),
  });

  const spring = dials.spring as SpringConfig;
  const overlayOpacity = dials.overlayOpacity as number;
  const borderRadius = dials.borderRadius as number;

  return (
    <>
      {/* Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="spring-modal-overlay"
            className="fixed inset-0 z-50 cursor-pointer"
            style={{ backgroundColor: 'black' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: overlayOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Content — key includes animKey so replay re-mounts with fresh entrance */}
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            key={`spring-modal-${animKey}`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <motion.div
              className="bg-zinc-900 border border-zinc-800 w-full max-w-md shadow-2xl shadow-black/60 pointer-events-auto overflow-hidden"
              style={{ borderRadius }}
              initial={{ scale: 0.85, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 8 }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              transition={spring as any}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
                <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
                <button
                  onClick={onClose}
                  className="text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="px-5 py-6">
                {children ?? <SpringModalDefaultBody />}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

function SpringModalDefaultBody() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400 leading-relaxed">
        This modal entrance is driven by a configurable spring. Use the{' '}
        <span className="text-zinc-200 font-medium">DialKit</span> panel to
        tune each parameter and hit <span className="text-zinc-200 font-medium">Replay Entrance</span> to
        re-trigger the animation without closing.
      </p>

      <div className="grid grid-cols-2 gap-2">
        {CONTROLS_INFO.map(({ label, desc, icon }) => (
          <div key={label} className="bg-zinc-800/60 rounded-xl px-3 py-3 space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-base leading-none">{icon}</span>
              <span className="text-xs font-semibold text-zinc-200">{label}</span>
            </div>
            <p className="text-xs text-zinc-500 pl-0.5">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const CONTROLS_INFO = [
  { label: 'Spring',        icon: '🌀', desc: 'visualDuration + bounce' },
  { label: 'Overlay',       icon: '🌑', desc: 'backdrop opacity'        },
  { label: 'Border Radius', icon: '⬛', desc: 'corner curvature'        },
  { label: 'Replay',        icon: '↺',  desc: 're-trigger entrance'     },
];
