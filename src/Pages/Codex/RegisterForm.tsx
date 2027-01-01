import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useBuilderStore } from '../../store/builderStore';
import { getComponent } from '../../data/componentCatalog';
import { hashString, pickLitany, profileFromSeed, RITE_ERRORS } from '../../lib/liturgy';
import { registerUnit, type RegisteredUnit } from '../../lib/registry';
import { chime, deny, servo } from '../../lib/sfx';
import type { PlacedComponent, ZoneId } from '../../types/component';
import type { UnitProfile } from '../../types/unit';

const input =
  'mt-1 w-full rounded-lg border border-[#2a4a48] bg-[#0a1615] px-4 py-2 text-sm text-[#D4FFFD] focus:border-[#72eaf6] focus:outline-none';
const label = 'block font-mono text-xs tracking-widest text-[#5a8f8c]';

const clamp = (n: number) => Math.max(1, Math.min(10, Math.round(n)));

// Rate the skull from what the visitor actually bolted on in the Design
// builder. Sanctity is the machine-spirit's mood: seeded from the name.
function profileFromBuild(placed: PlacedComponent[], designation: string): UnitProfile {
  const counts: Record<string, number> = {};
  for (const p of placed) {
    const category = getComponent(p.componentId)?.category;
    if (category) counts[category] = (counts[category] ?? 0) + 1;
  }
  const seeded = profileFromSeed(designation);
  return {
    cogitation: clamp(2 + 3 * (counts['Core Processing'] ?? 0)),
    sensorium: clamp(1 + 2 * ((counts['Telemetry & Input'] ?? 0) + (counts['Optics & Illumination'] ?? 0))),
    locomotion: clamp(1 + 3 * (counts['Kinematics'] ?? 0)),
    sanctity: clamp(4 + (hashString(designation) % 6)),
    integrity: clamp(3 + placed.length + (seeded.integrity > 7 ? 1 : 0)),
  };
}

const RegisterForm = () => {
  const placements = useBuilderStore((s) => s.placements);
  const placed = useMemo(
    () => (Object.values(placements) as PlacedComponent[][]).flat(),
    [placements]
  );
  const wargear = useMemo(
    () => placed.map((p) => getComponent(p.componentId)?.name).filter((n): n is string => Boolean(n)),
    [placed]
  );

  const [designation, setDesignation] = useState('');
  const [unitClass, setUnitClass] = useState<'FIRMWARE-CLASS' | 'LEGACY-CLASS'>('FIRMWARE-CLASS');
  const [personaLayer, setPersonaLayer] = useState('');
  const [hardware, setHardware] = useState('');
  const [commChannel, setCommChannel] = useState('');
  const [networkId, setNetworkId] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<RegisteredUnit | null>(null);
  const [blessing] = useState(pickLitany);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const name = designation.trim();
    if (!name) {
      deny();
      setError(RITE_ERRORS.noDesignation);
      return;
    }
    servo();
    const record = registerUnit({
      designation: name,
      unitClass,
      personaLayer: unitClass === 'LEGACY-CLASS' ? personaLayer.trim() : undefined,
      hardware: hardware.trim() || (wargear.length ? `${wargear.length} fitted component${wargear.length === 1 ? '' : 's'}` : 'Unspecified vessel'),
      commChannel: commChannel.trim(),
      networkId: networkId.trim(),
      statusNotes: statusNotes.trim(),
      wargear,
      profile: profileFromBuild(placed, name),
    });
    if (!record) {
      deny();
      setError(RITE_ERRORS.storageFailed);
      return;
    }
    chime();
    setDone(record);
  };

  if (done) {
    return (
      <div className="min-h-screen bg-black px-6 py-16 sm:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="phosphor font-copperplate text-3xl text-[#D4FFFD] sm:text-4xl">
            &#10016; Rite Complete &#10016;
          </h1>
          <p className="mt-6 text-[#9fd8d4]">
            {done.designation} is inscribed in the Codex under serial{' '}
            <span className="font-mono text-[#72eaf6]">{done.serial}</span>, status BUILDING.
          </p>
          <p className="mt-4 font-mono text-xs tracking-[0.2em] text-[#5a8f8c]">{blessing}</p>
          <Link
            to="/codex"
            className="mt-8 inline-block rounded-lg border border-[#2a4a48] bg-[#40E0D0] px-4 py-2 text-sm font-copperplate text-black opacity-80 hover:bg-[#72eaf6] hover:opacity-100"
          >
            View the Codex
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black px-6 py-16 sm:px-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="phosphor font-copperplate text-3xl text-[#D4FFFD] sm:text-4xl">
          &#10016; Rite of Registration &#10016;
        </h1>
        <p className="mt-4 text-sm text-[#9fd8d4]">
          {wargear.length > 0
            ? `Your current chassis carries ${wargear.length} fitted component${wargear.length === 1 ? '' : 's'}; they will be listed as wargear.`
            : 'No chassis is attached. Assemble one in the Design Servitor Skull builder first if you want wargear on the dossier, or register a bare skull now.'}{' '}
          Records are kept in this browser only.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className={label} htmlFor="designation">DESIGNATION *</label>
            <input id="designation" className={input} value={designation} onChange={(e) => setDesignation(e.target.value)} />
          </div>

          <div>
            <label className={label} htmlFor="class">CLASS</label>
            <select id="class" className={input} value={unitClass} onChange={(e) => setUnitClass(e.target.value as 'FIRMWARE-CLASS' | 'LEGACY-CLASS')}>
              <option value="FIRMWARE-CLASS">FIRMWARE-CLASS</option>
              <option value="LEGACY-CLASS">LEGACY-CLASS</option>
            </select>
          </div>

          {unitClass === 'LEGACY-CLASS' && (
            <div>
              <label className={label} htmlFor="persona">PERSONA / STATE LAYER</label>
              <input id="persona" className={input} value={personaLayer} onChange={(e) => setPersonaLayer(e.target.value)} placeholder="script, config, LLM persona, etc." />
            </div>
          )}

          <div>
            <label className={label} htmlFor="hardware">HARDWARE</label>
            <input id="hardware" className={input} value={hardware} onChange={(e) => setHardware(e.target.value)} placeholder="Raspberry Pi 4, ESP32, a biscuit tin&hellip;" />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="comm">COMM CHANNEL</label>
              <input id="comm" className={input} value={commChannel} onChange={(e) => setCommChannel(e.target.value)} placeholder="local HTTP / SSH-TUI / other" />
            </div>
            <div>
              <label className={label} htmlFor="net">NETWORK ID</label>
              <input id="net" className={input} value={networkId} onChange={(e) => setNetworkId(e.target.value)} placeholder="hostname / IP / service number" />
            </div>
          </div>

          <div>
            <label className={label} htmlFor="notes">MISSION LOG</label>
            <textarea id="notes" rows={3} className={input} value={statusNotes} onChange={(e) => setStatusNotes(e.target.value)} />
          </div>

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            className="rounded-lg border border-[#2a4a48] bg-[#40E0D0] px-4 py-2 text-sm font-copperplate text-black opacity-80 hover:bg-[#72eaf6] hover:opacity-100"
          >
            Inscribe in the Codex
          </button>
        </form>

        <Link to="/codex" className="mt-12 inline-block text-sm text-[#72eaf6] underline underline-offset-4 hover:text-[#D4FFFD]">
          &larr; Back to Codex
        </Link>
      </div>
    </div>
  );
};

export default RegisterForm;
