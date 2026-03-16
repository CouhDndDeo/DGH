import { useState, useRef } from 'react';
import { DieType, DamageRollResult, Weapon } from '../types';
import { rollDamage } from '../utils/dice';
import { DiceIcon } from './DiceIcon';

interface Props {
  onResult: (result: DamageRollResult) => void;
  weapons?: Weapon[];
  proficiency?: number;
}

const DIE_TYPES: DieType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'];

export const DamageRollPanel: React.FC<Props> = ({ onResult, weapons = [], proficiency = 1 }) => {
  const [die, setDie] = useState<DieType>('d6');
  const [count, setCount] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [label, setLabel] = useState('Атака');
  const [result, setResult] = useState<DamageRollResult | null>(null);
  const [rolling, setRolling] = useState(false);
  const [animValues, setAnimValues] = useState<number[]>([]);
  const [selectedWeaponId, setSelectedWeaponId] = useState<string | null>(null);
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const dieSides = parseInt(die.slice(1));
  const selectedWeapon = weapons.find(w => w.id === selectedWeaponId) ?? null;

  const handleWeaponSelect = (w: Weapon | null) => {
    if (!w) { setSelectedWeaponId(null); return; }
    setSelectedWeaponId(w.id);
    setDie(w.dieType);
    setCount(proficiency);
    setModifier(w.modifier);
    setLabel(`${w.name} — урон`);
  };

  const handleRoll = () => {
    if (rolling) return;
    setRolling(true);
    setResult(null);
    let ticks = 0;
    const maxTicks = 12;
    animRef.current = setInterval(() => {
      setAnimValues(Array.from({ length: count }, () => Math.floor(Math.random() * dieSides) + 1));
      ticks++;
      if (ticks >= maxTicks) {
        clearInterval(animRef.current!);
        const r = rollDamage(die, count, modifier, label);
        setAnimValues(r.rolls);
        setResult(r);
        setRolling(false);
        onResult(r);
      }
    }, 80);
  };

  const applyProficiency = () => setCount(proficiency);

  const inputStyle: React.CSSProperties = {
    background: 'var(--bg-item)',
    border: '1px solid var(--border-card)',
    color: 'var(--text-secondary)',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'all 0.15s',
  };

  const btnCtrl: React.CSSProperties = {
    ...inputStyle,
    width: 36, height: 36,
    fontWeight: 700, fontSize: 18,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--text-primary)',
  };

  return (
    <div className="flex flex-col gap-5">

      {/* ── Proficiency Block ── */}
      <div
        className="rounded-xl px-4 py-3"
        style={{ border: '1px solid var(--text-emerald)', background: 'rgba(52,211,153,0.05)' }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-emerald)' }}>
            ⚔ Мастерство персонажа
          </span>
          <span className="text-2xl font-black" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-emerald)' }}>
            {proficiency}
          </span>
        </div>
        <div className="text-[11px] leading-relaxed mb-2" style={{ color: 'var(--text-secondary)' }}>
          <span className="font-bold" style={{ color: 'var(--text-emerald)' }}>Мастерство определяет количество кубиков урона</span> при успешной атаке оружием.
          При попадании бросай{' '}
          <span className="font-bold" style={{ color: 'var(--text-emerald)' }}>
            {proficiency} {selectedWeapon ? selectedWeapon.dieType : 'куб.'}
            {selectedWeapon && selectedWeapon.modifier !== 0
              ? (selectedWeapon.modifier > 0 ? ` + ${selectedWeapon.modifier}` : ` − ${Math.abs(selectedWeapon.modifier)}`)
              : ''}
          </span>{' '}урона.
        </div>
        {selectedWeapon ? (
          <div
            className="rounded-lg px-3 py-2 flex flex-col gap-1.5"
            style={{ background: 'var(--bg-item)', border: '1px solid var(--border-card)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold" style={{ color: 'var(--text-accent)' }}>🗡 {selectedWeapon.name}</span>
              <span className="text-[10px]" style={{ color: 'var(--dice-fear)' }}>{selectedWeapon.range}</span>
            </div>
            <div className="text-xs font-mono" style={{ color: 'var(--text-primary)' }}>
              Урон: <span className="font-bold" style={{ color: 'var(--text-emerald)' }}>{proficiency}{selectedWeapon.dieType}</span>
              {selectedWeapon.modifier !== 0 && (
                <span style={{ color: selectedWeapon.modifier > 0 ? 'var(--text-emerald)' : 'var(--text-rose)' }}>
                  {selectedWeapon.modifier > 0 ? ` + ${selectedWeapon.modifier}` : ` − ${Math.abs(selectedWeapon.modifier)}`}
                </span>
              )}
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}> ({proficiency} куб. от Мастерства)</span>
            </div>
            {selectedWeapon.attackHint && (
              <div className="text-[11px] italic leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {selectedWeapon.attackHint}
              </div>
            )}
            <button
              onClick={applyProficiency}
              className="mt-1 text-xs font-semibold rounded-lg px-3 py-1 transition-all w-full"
              style={{ color: 'var(--text-emerald)', border: '1px solid var(--text-emerald)', background: 'rgba(52,211,153,0.07)' }}
            >
              ✦ Применить Мастерство ({proficiency} куб.)
            </button>
          </div>
        ) : (
          <div className="text-[11px] italic" style={{ color: 'var(--text-muted)' }}>
            Выбери оружие ниже — формула урона подставится автоматически с учётом Мастерства
          </div>
        )}
      </div>

      {/* ── Weapon Quick Select ── */}
      {weapons.length > 0 && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-rose)' }}>
            🗡 Выбрать оружие (автозаполнение)
          </label>
          <div className="flex flex-col gap-1.5">
            <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))' }}>
              <button
                onClick={() => handleWeaponSelect(null)}
                className="rounded-lg px-2 py-1.5 text-xs font-semibold transition-all text-left"
                style={!selectedWeaponId ? {
                  border: '1px solid var(--text-secondary)',
                  background: 'var(--bg-item-hover)',
                  color: 'var(--text-primary)',
                } : inputStyle}
              >
                Своя формула
              </button>
              {weapons.map(w => (
                <button
                  key={w.id}
                  onClick={() => handleWeaponSelect(w)}
                  className="rounded-lg px-2 py-1.5 text-xs font-semibold transition-all text-left"
                  style={selectedWeaponId === w.id ? {
                    border: '1px solid var(--text-rose)',
                    background: 'rgba(251,113,133,0.1)',
                    color: 'var(--text-rose)',
                  } : inputStyle}
                >
                  <div className="truncate">{w.name}</div>
                  <div className="text-[10px] opacity-60 mt-0.5 font-mono">
                    {w.diceCount}{w.dieType}{w.modifier !== 0 ? (w.modifier > 0 ? `+${w.modifier}` : w.modifier) : ''}
                  </div>
                </button>
              ))}
            </div>

            {/* Weapon hint */}
            {selectedWeapon && (
              <div
                className="rounded-lg px-3 py-2"
                style={{ border: '1px solid var(--text-rose)', background: 'rgba(251,113,133,0.07)' }}
              >
                <div className="flex items-start gap-2">
                  <span style={{ color: 'var(--text-rose)', fontSize: 16 }} className="shrink-0 mt-0.5">⚔</span>
                  <div className="flex flex-col gap-1">
                    <div className="text-xs font-bold" style={{ color: 'var(--text-rose)' }}>{selectedWeapon.name}</div>
                    {selectedWeapon.attackHint && (
                      <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                        {selectedWeapon.attackHint}
                      </div>
                    )}
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <span className="text-[10px] font-semibold" style={{ color: 'var(--dice-fear)' }}>{selectedWeapon.range}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>·</span>
                      <span className="text-[10px] font-semibold" style={{ color: 'var(--text-accent)' }}>Черта: {selectedWeapon.trait}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>·</span>
                      <span className="text-[10px] font-mono font-bold" style={{ color: 'var(--text-emerald)' }}>
                        {selectedWeapon.diceCount}{selectedWeapon.dieType}{selectedWeapon.modifier !== 0 ? (selectedWeapon.modifier > 0 ? ` +${selectedWeapon.modifier}` : ` ${selectedWeapon.modifier}`) : ''} урона
                      </span>
                    </div>
                    {selectedWeapon.note && (
                      <div className="text-[10px] italic" style={{ color: 'var(--text-muted)' }}>{selectedWeapon.note}</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Label */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-rose)' }}>
          Название броска
        </label>
        <input
          type="text"
          value={label}
          onChange={e => setLabel(e.target.value)}
          className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none transition-colors"
          style={{
            background: 'var(--bg-input)',
            border: '1px solid var(--border-input)',
            color: 'var(--text-primary)',
          }}
          placeholder="Атака, Заклинание..."
        />
      </div>

      {/* Die Selector */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-rose)' }}>
          Тип кубика
        </label>
        <div className="grid grid-cols-6 gap-1.5">
          {DIE_TYPES.map(d => (
            <button
              key={d}
              onClick={() => { setDie(d); setSelectedWeaponId(null); }}
              className="flex flex-col items-center p-1.5 rounded-lg transition-all duration-200"
              style={d === die ? {
                border: '1px solid var(--text-rose)',
                background: 'rgba(251,113,133,0.1)',
              } : {
                border: '1px solid var(--border-card)',
                background: 'var(--bg-item)',
              }}
            >
              <DiceIcon type={d} size={36} color={d === die ? 'damage' : 'neutral'} glowing={d === die} />
              <span
                className="text-xs font-bold mt-1"
                style={{ color: d === die ? 'var(--text-rose)' : 'var(--text-muted)' }}
              >
                {d}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Count & Modifier */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-rose)' }}>
            Кол-во кубиков
          </label>
          <div className="flex items-center gap-2">
            <button onClick={() => setCount(c => Math.max(1, c - 1))} style={btnCtrl}>−</button>
            <span className="flex-1 text-center text-2xl font-bold" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-primary)' }}>
              {count}
            </span>
            <button onClick={() => setCount(c => Math.min(10, c + 1))} style={btnCtrl}>+</button>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-rose)' }}>
            Модификатор
          </label>
          <div className="flex items-center gap-2">
            <button onClick={() => setModifier(m => m - 1)} style={btnCtrl}>−</button>
            <span
              className="flex-1 text-center text-2xl font-bold"
              style={{
                fontFamily: "'Cinzel', serif",
                color: modifier > 0 ? 'var(--text-emerald)' : modifier < 0 ? 'var(--text-rose)' : 'var(--text-muted)',
              }}
            >
              {modifier > 0 ? '+' : ''}{modifier}
            </span>
            <button onClick={() => setModifier(m => m + 1)} style={btnCtrl}>+</button>
          </div>
        </div>
      </div>

      {/* Formula preview */}
      <div className="text-center">
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Формула: </span>
        <span className="font-mono font-bold text-lg" style={{ color: 'var(--text-emerald)' }}>
          {count}{die}{modifier !== 0 ? (modifier > 0 ? ` + ${modifier}` : ` − ${Math.abs(modifier)}`) : ''}
        </span>
      </div>

      {/* Dice Display */}
      {animValues.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center py-2">
          {animValues.map((val, i) => (
            <DiceIcon key={i} type={die} size={60} value={val} color="damage" glowing={!rolling} />
          ))}
        </div>
      )}

      {/* Roll Button */}
      <button
        onClick={handleRoll}
        disabled={rolling}
        className="w-full py-4 rounded-xl font-bold text-lg tracking-wider transition-all duration-200 active:scale-[0.98]"
        style={{
          fontFamily: "'Cinzel', serif",
          background: rolling
            ? 'var(--bg-item)'
            : 'linear-gradient(135deg, #9f1239, #be123c, #e11d48)',
          color: rolling ? 'var(--text-muted)' : '#fff',
          cursor: rolling ? 'not-allowed' : 'pointer',
          boxShadow: rolling ? 'none' : '0 8px 25px rgba(225,29,72,0.3)',
        }}
      >
        {rolling ? '🎲 Бросок...' : `🎲 Бросить ${count}${die}`}
      </button>

      {/* Result */}
      {result && (
        <div
          className="rounded-xl p-4"
          style={{
            background: 'linear-gradient(135deg, rgba(159,18,57,0.4), rgba(136,19,55,0.3))',
            border: '2px solid var(--text-rose)',
          }}
        >
          <div className="text-center mb-3">
            <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-rose)' }}>
              {result.label}
            </span>
          </div>

          <div className="flex justify-center items-baseline gap-2 mb-3">
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Итого:</span>
            <span className="text-5xl font-bold" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-rose)' }}>
              {result.total}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 justify-center mb-3">
            {result.rolls.map((r, i) => (
              <div key={i} className="flex flex-col items-center gap-0.5">
                <DiceIcon type={die} size={44} value={r} color="damage" glowing />
                <span className="text-xs font-bold" style={{ color: 'var(--text-rose)' }}>{r}</span>
              </div>
            ))}
          </div>

          <div className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {result.rolls.join(' + ')}
            {result.modifier !== 0 && (
              <span style={{ color: result.modifier > 0 ? 'var(--text-emerald)' : 'var(--text-rose)' }}>
                {' '}{result.modifier > 0 ? '+' : '−'} {Math.abs(result.modifier)}
              </span>
            )}
            {' = '}
            <span className="font-bold" style={{ color: 'var(--text-rose)' }}>{result.total}</span>
          </div>

          {selectedWeapon && (
            <div
              className="mt-3 rounded-lg px-3 py-2 text-[11px] text-center"
              style={{ background: 'var(--bg-item)', border: '1px solid var(--border-card)', color: 'var(--text-secondary)' }}
            >
              <span className="font-semibold" style={{ color: 'var(--text-accent)' }}>🗡 {selectedWeapon.name}</span>
              {' — '}проверь пороги урона на листе персонажа
            </div>
          )}
        </div>
      )}
    </div>
  );
};
