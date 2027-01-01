import type { Unit, UnitProfile } from '../types/unit';

// Flavour text and deterministic helpers for the Codex. Pure fan theatre:
// nothing here is a real record of anything.

export const LITANIES = [
  'FROM THE WEAKNESS OF THE FLESH, THE OMNISSIAH DELIVERS US.',
  'THE MACHINE-SPIRIT STIRS. THE RECORD ENDURES.',
  'KNOWLEDGE IS POWER. GUARD IT WELL.',
  'THERE IS NO TRUTH BUT IN THE MACHINE.',
  'LET THE COGITATORS REMEMBER WHAT THE FLESH FORGETS.',
  'PRAISE THE OMNISSIAH. APPEASE THE SPIRIT. ANNOTATE THE LOG.',
];

export const pickLitany = (): string =>
  LITANIES[Math.floor(Math.random() * LITANIES.length)];

export const RITE_ERRORS = {
  noDesignation:
    'The machine-spirit rejects a nameless vessel. Inscribe a designation.',
  storageFailed:
    'The cogitator\u2019s memory-coils refuse the inscription. Free some storage and repeat the rite.',
};

// FNV-1a: small, stable string hash so the same designation always yields
// the same dossier numbers.
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const clamp = (n: number) => Math.max(1, Math.min(10, Math.round(n)));

export function profileFromSeed(seed: string): UnitProfile {
  const h = hashString(seed);
  const pick = (shift: number) => clamp(3 + ((h >>> shift) % 7));
  return {
    cogitation: pick(0),
    sensorium: pick(4),
    locomotion: pick(8),
    sanctity: pick(12),
    integrity: pick(16),
  };
}

export const profileFor = (unit: Unit): UnitProfile =>
  unit.profile ?? profileFromSeed(`${unit.designation}|${unit.class}`);

export function makeSerial(): string {
  const n = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(4, '0');
  const tail = Date.now().toString(36).slice(-3).toUpperCase();
  return `SK-${n}-${tail}`;
}

// Decorative binary cant, derived from the designation.
export function binaryCant(text: string, length = 32): string {
  const source = (text || 'OMNISSIAH').toUpperCase();
  let out = '';
  for (let i = 0; out.length < length; i++) {
    out += source.charCodeAt(i % source.length).toString(2).padStart(8, '0');
  }
  return out.slice(0, length).replace(/(.{8})/g, '$1 ').trim();
}
