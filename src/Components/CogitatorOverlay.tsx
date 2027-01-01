import { useEffect, useState, useSyncExternalStore } from 'react';
import { bootChime, isSoundOn, setSound, subscribeSound, tick, unlockSound } from '../lib/sfx';

const BOOT_KEY = 'servoskull-booted';
const BOOT_LINES = [
  'COGITATOR NODE 77-ALPHA // SERVO-SKULL CODEX',
  'AWAKENING MACHINE-SPIRIT ........... [ OK ]',
  'CONSULTING THE RECORD .............. [ OK ]',
  'SANCTIFYING CONNECTION ............. [ OK ]',
  'BY THE GRACE OF THE OMNISSIAH, THE CODEX IS OPEN.',
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const alreadyBooted = () => {
  try {
    return sessionStorage.getItem(BOOT_KEY) === '1';
  } catch {
    return true;
  }
};

const BootSequence = ({ onDone }: { onDone: () => void }) => {
  const [shown, setShown] = useState(1);

  useEffect(() => {
    bootChime();
    const lineTimer = window.setInterval(() => setShown((n) => n + 1), 650);
    const endTimer = window.setTimeout(onDone, BOOT_LINES.length * 650 + 700);
    const skip = () => onDone();
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      window.clearInterval(lineTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black px-6"
      role="status"
      aria-label="Loading the Codex"
    >
      <pre className="phosphor max-w-full overflow-hidden whitespace-pre-wrap font-mono text-xs leading-7 text-[#72eaf6] sm:text-sm">
        {BOOT_LINES.slice(0, shown).join('\n')}
        <span className="cursor-blink">{'\u2588'}</span>
        {'\n\n'}
        <span className="text-[#5a8f8c]">[ press any key to skip ]</span>
      </pre>
    </div>
  );
};

// Site-wide CRT treatment: scanlines, vignette, boot sequence, and the
// (off by default) sound toggle.
const CogitatorOverlay = () => {
  const soundOn = useSyncExternalStore(subscribeSound, isSoundOn);
  const [booting, setBooting] = useState(() => !alreadyBooted() && !prefersReducedMotion());

  const finishBoot = () => {
    try {
      sessionStorage.setItem(BOOT_KEY, '1');
    } catch {
      /* ignore */
    }
    setBooting(false);
  };

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      unlockSound();
      const el = e.target as HTMLElement | null;
      if (el?.closest('a, button')) tick();
    };
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', unlockSound);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', unlockSound);
    };
  }, []);

  return (
    <>
      <div className="crt-overlay" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setSound(!soundOn)}
        aria-pressed={soundOn}
        className="fixed bottom-4 right-4 z-50 rounded border border-[#2a4a48] bg-black/80 px-3 py-1 font-mono text-xs text-[#72eaf6] hover:border-[#72eaf6]"
      >
        {soundOn ? '\u25C9 MACHINE-NOISE: ON' : '\u25CB MACHINE-NOISE: OFF'}
      </button>
      {booting && <BootSequence onDone={finishBoot} />}
    </>
  );
};

export default CogitatorOverlay;
