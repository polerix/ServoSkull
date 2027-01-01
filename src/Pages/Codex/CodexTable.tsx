import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import legacyUnits from '../../data/units.json';
import { loadRegisteredUnits, purgeUnit, type RegisteredUnit } from '../../lib/registry';
import { pickLitany } from '../../lib/liturgy';
import { deny } from '../../lib/sfx';
import type { Unit } from '../../types/unit';
import UnitDossier from './UnitDossier';

// Canon-reference entries (docs/LORE_COMPENDIUM.md) ship with the site.
// Anything a visitor registers lives in their own browser only.
const canonUnits = legacyUnits as Unit[];

const CodexTable = () => {
  const [query, setQuery] = useState('');
  const [registered, setRegistered] = useState<RegisteredUnit[]>(() => loadRegisteredUnits());
  const litany = useMemo(pickLitany, []);

  const allUnits: Unit[] = useMemo(() => [...registered, ...canonUnits], [registered]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allUnits;
    return allUnits.filter((unit) =>
      [unit.designation, unit.class, unit.status, unit.hardware, unit.serial]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(q))
    );
  }, [query, allUnits]);

  const handlePurge = (unit: RegisteredUnit) => {
    if (!window.confirm(`Commit ${unit.designation} to the pyre? The record cannot be recovered.`)) {
      return;
    }
    deny();
    setRegistered(purgeUnit(unit.serial));
  };

  return (
    <div className="min-h-screen bg-black px-6 py-16 sm:px-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="phosphor font-copperplate text-3xl text-[#D4FFFD] sm:text-4xl">
          &#10016; Servo-Skull Codex &#10016;
        </h1>
        <p className="mt-2 font-mono text-xs tracking-[0.2em] text-[#5a8f8c]">{litany}</p>
        <p className="mt-4 text-[#9fd8d4]">
          The operative register &mdash; one dossier per servo-skull, built, deployed, or
          canon-referenced. Canon entries come from{' '}
          <code className="text-[#72eaf6]">src/data/units.json</code>. Skulls you register are
          inscribed in this device&rsquo;s memory-coils only; no other soul will see them.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search designation, class, status, serial&hellip;"
            className="w-full max-w-md rounded-lg border border-[#2a4a48] bg-[#0a1615] px-4 py-2 text-sm text-[#D4FFFD] placeholder:text-[#5a8f8c] focus:border-[#72eaf6] focus:outline-none sm:w-80"
          />
          <Link
            to="/codex/register"
            className="rounded-lg border border-[#2a4a48] bg-[#40E0D0] px-4 py-2 text-sm font-copperplate text-black opacity-80 hover:bg-[#72eaf6] hover:opacity-100"
          >
            + Register a skull
          </Link>
          <Link
            to="/codex/docs"
            className="text-sm text-[#72eaf6] underline underline-offset-4 hover:text-[#D4FFFD]"
          >
            Browse technical docs &rarr;
          </Link>
        </div>

        <div className="mt-10 space-y-6">
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#2a4a48] bg-[#0a1615] p-8 text-center">
              <p className="text-[#D4FFFD]">The record holds nothing matching &ldquo;{query}&rdquo;.</p>
            </div>
          ) : (
            filtered.map((unit, i) => (
              <UnitDossier
                key={unit.serial || `${unit.designation}-${i}`}
                unit={unit}
                onPurge={unit.serial ? () => handlePurge(unit as RegisteredUnit) : undefined}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CodexTable;
