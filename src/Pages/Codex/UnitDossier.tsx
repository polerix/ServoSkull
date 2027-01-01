import type { Unit, UnitStatus } from '../../types/unit';
import { binaryCant, profileFor } from '../../lib/liturgy';

// Tabletop-module styling per status: the stamp colour on the dossier.
const STATUS_STYLES: Record<UnitStatus, string> = {
  ACTIVE: 'text-[#72eaf6]',
  BUILDING: 'text-slate-300',
  DAMAGED: 'text-amber-400',
  LOST: 'text-amber-400',
  CORRUPTED: 'text-purple-300',
  DESTROYED: 'text-red-400',
  DECOMMISSIONED: 'text-neutral-400',
};

const STAT_LABELS: { key: keyof ReturnType<typeof profileFor>; label: string }[] = [
  { key: 'cogitation', label: 'COG' },
  { key: 'sensorium', label: 'SEN' },
  { key: 'locomotion', label: 'LOC' },
  { key: 'sanctity', label: 'SAN' },
  { key: 'integrity', label: 'INT' },
];

const StatBar = ({ value }: { value: number }) => (
  <div className="mt-1 flex gap-[2px]" aria-hidden="true">
    {Array.from({ length: 10 }, (_, i) => (
      <span
        key={i}
        className={`h-2 w-full ${i < value ? 'bg-[#40E0D0]' : 'bg-[#12302d]'}`}
      />
    ))}
  </div>
);

interface Props {
  unit: Unit;
  onPurge?: () => void;
}

const real = (v?: string) => (v && !/^n\/a\b/i.test(v.trim()) ? v : undefined);

const UnitDossier = ({ unit: raw, onPurge }: Props) => {
  const unit: Unit = {
    ...raw,
    commChannel: real(raw.commChannel),
    networkId: real(raw.networkId),
    gpioMapRef: real(raw.gpioMapRef),
  };
  const profile = profileFor(unit);
  const isCanon = unit.class === 'LEGACY-CLASS';

  return (
    <article className="relative overflow-hidden rounded border border-[#2a4a48] bg-[#0a1615] p-5 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1a2f2d] pb-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.25em] text-[#5a8f8c]">
            DOSSIER {unit.serial ? `// ${unit.serial}` : '// CANON RECORD'}
          </p>
          <h2 className="phosphor mt-1 font-copperplate text-2xl text-[#72eaf6]">
            {unit.designation || 'Unnamed unit'}
          </h2>
          <p className="mt-1 text-xs text-[#9fd8d4]">
            {unit.class}
            {isCanon ? ' \u00B7 Black Library reference' : ' \u00B7 Registered build'}
          </p>
        </div>
        <span className={`stamp text-sm ${STATUS_STYLES[unit.status] ?? STATUS_STYLES.BUILDING}`}>
          {unit.status}
        </span>
      </header>

      <section aria-label="Profile" className="mt-4 grid grid-cols-5 gap-2 text-center">
        {STAT_LABELS.map(({ key, label }) => (
          <div key={key}>
            <p className="font-mono text-[10px] tracking-widest text-[#5a8f8c]">{label}</p>
            <p className="font-copperplate text-lg text-[#D4FFFD]">{profile[key]}</p>
            <StatBar value={profile[key]} />
          </div>
        ))}
      </section>

      <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {unit.personaLayer && (
          <div className="sm:col-span-2">
            <dt className="text-[#5a8f8c]">Persona / state layer</dt>
            <dd className="text-[#D4FFFD]">{unit.personaLayer}</dd>
          </div>
        )}
        {unit.hardware && (
          <div>
            <dt className="text-[#5a8f8c]">Hardware</dt>
            <dd className="text-[#D4FFFD]">{unit.hardware}</dd>
          </div>
        )}
        {unit.commChannel && (
          <div>
            <dt className="text-[#5a8f8c]">Comm channel</dt>
            <dd className="text-[#D4FFFD]">{unit.commChannel}</dd>
          </div>
        )}
        {unit.networkId && (
          <div>
            <dt className="text-[#5a8f8c]">Network ID</dt>
            <dd className="text-[#D4FFFD]">{unit.networkId}</dd>
          </div>
        )}
        {unit.firstDeployed && (
          <div>
            <dt className="text-[#5a8f8c]">First deployed</dt>
            <dd className="text-[#D4FFFD]">{unit.firstDeployed}</dd>
          </div>
        )}
        {unit.gpioMapRef && (
          <div>
            <dt className="text-[#5a8f8c]">GPIO map</dt>
            <dd className="text-[#D4FFFD]">{unit.gpioMapRef}</dd>
          </div>
        )}
      </dl>

      {unit.wargear && unit.wargear.length > 0 && (
        <section className="mt-4">
          <h3 className="font-mono text-[10px] tracking-[0.25em] text-[#5a8f8c]">WARGEAR</h3>
          <ul className="mt-1 flex flex-wrap gap-2">
            {unit.wargear.map((item, i) => (
              <li
                key={`${item}-${i}`}
                className="rounded border border-[#2a4a48] px-2 py-0.5 text-xs text-[#9fd8d4]"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {unit.statusNotes && (
        <section className="mt-4 border-t border-[#1a2f2d] pt-3">
          <h3 className="font-mono text-[10px] tracking-[0.25em] text-[#5a8f8c]">MISSION LOG</h3>
          <p className="mt-1 text-sm text-[#9fd8d4]">{unit.statusNotes}</p>
        </section>
      )}

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1a2f2d] pt-3">
        <p className="font-mono text-[10px] tracking-widest text-[#2a6a68]" aria-hidden="true">
          {binaryCant(unit.designation)}
        </p>
        {onPurge && (
          <button
            type="button"
            onClick={onPurge}
            className="font-mono text-xs text-amber-400 underline underline-offset-4 hover:text-amber-300"
          >
            Commit to the pyre
          </button>
        )}
      </footer>
    </article>
  );
};

export default UnitDossier;
