import type { Unit, UnitProfile, UnitStatus } from '../types/unit';
import { makeSerial } from './liturgy';

// Fan-made registry held in this browser's localStorage. Nothing leaves the
// device; clearing site data erases it. That is the whole design.

const KEY = 'servoskull-codex-register';

export interface RegisteredUnit extends Unit {
  serial: string;
  profile: UnitProfile;
  registeredAt: string;
}

export interface NewUnitInput {
  designation: string;
  unitClass: string;
  personaLayer?: string;
  hardware?: string;
  commChannel?: string;
  networkId?: string;
  statusNotes?: string;
  wargear: string[];
  profile: UnitProfile;
}

function read(): RegisteredUnit[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as RegisteredUnit[]) : [];
  } catch {
    return [];
  }
}

function write(list: RegisteredUnit[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export const loadRegisteredUnits = (): RegisteredUnit[] => read();

// Returns the new record, or null if the browser refused to store it.
export function registerUnit(input: NewUnitInput): RegisteredUnit | null {
  const now = new Date();
  const status: UnitStatus = 'BUILDING';
  const unit: RegisteredUnit = {
    serial: makeSerial(),
    designation: input.designation,
    class: input.unitClass,
    personaLayer: input.personaLayer || undefined,
    hardware: input.hardware || undefined,
    commChannel: input.commChannel || undefined,
    networkId: input.networkId || undefined,
    statusNotes: input.statusNotes || undefined,
    wargear: input.wargear,
    profile: input.profile,
    status,
    registeredAt: now.toISOString(),
    firstDeployed: now.toLocaleDateString(),
    lastUpdated: now.toLocaleDateString(),
  };
  return write([unit, ...read()]) ? unit : null;
}

export function purgeUnit(serial: string): RegisteredUnit[] {
  const next = read().filter((u) => u.serial !== serial);
  write(next);
  return next;
}
