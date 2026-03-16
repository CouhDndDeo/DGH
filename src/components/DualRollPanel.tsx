import { useState, useRef } from 'react';
import { DualRollResult, Trait, Weapon } from '../types';
import { rollDual, getOutcomeLabel, getOutcomeDescription } from '../utils/dice';
import { DiceIcon } from './DiceIcon';

interface Props {
  traits: Trait[];
  weapons: Weapon[];
  onResult: (result: DualRollResult) => void;
  hope: number;
  fear: number;
  onHopeChange: (v: number) => void;
  onFearChange: (v: number) => void;
  proficiency: number;
}

const MAX_TOKENS = 12;

const OUTCOME_ICON: Record<string, string> = {
  critical: '✦',
  hope: '☀',
  fear: '☽',
  none: '',
};

const getOutcomeCardStyle = (outcome: string): React.CSSProperties => {
  if (outcome === 'critical') return {
    background: 'linear-gradient(135deg, rgba(120,80,0,0.5), rgba(90,60,0,0.4))',
    border: '2px solid var(--dice-hope)',
    color: 'var(--text-accent)',
  };
  if (outcome === 'hope') return {
    background: 'linear-gradient(135deg, rgba(0,60,100,0.5), rgba(0,50,80,0.4))',
    border: '2px solid var(--text-sky)',
    color: 'var(--text-sky)',
  };
  if (outcome === 'fear') return {
    background: 'linear-gradient(135deg, rgba(80,0,120,0.5), rgba(60,0,90,0.4))',
    border: '2px solid var(--dice-fear)',
    color: 'var(--dice-fear)',
  };
  return {
    background: 'var(--bg-item)',
    border: '2px solid var(--border-card)',
    color: 'var(--text-secondary)',
  };
};

export const DualRollPanel: React.FC<Props> = ({
  traits, weapons, onResult,
  hope, fear, onHopeChange, onFearChange,
  proficiency,
}) => {
  const [selectedTraitIdx, setSelectedTraitIdx] = useState(0);
  const [extraMod, setExtraMod] = useState(0);
  const [result, setResult] = useState<DualRollResult | null>(null);
  const [rolling, setRolling] = useState(false);
  const [hopeDice, setHopeDice] = useState<number>(6);
  const [fearDice, setFearDice] = useState<number>(6);
  const [selectedWeaponId, setSelectedWeaponId] = useState<string | null>(null);
  const [hopeFlash, setHopeFlash] = useState(false);
  const [fearFlash, setFearFlash] = useState(false);
  const [floatLabel, setFloatLabel] = useState<{ text: string; color: string } | null>(null);

  const animRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const trait = traits[selectedTraitIdx];
  const totalMod = trait.modifier + extraMod;
  const selectedWeapon = weapons.find(w => w.id === selectedWeaponId) ?? null;

  const handleWeaponSelect = (wId: string | null) => {
    setSelectedWeaponId(wId);
    if (wId) {
      const w = weapons.find(w => w.id === wId);
      if (w) {
        const idx = traits.findIndex(t => t.name === w.trait);
        if (idx >= 0) setSelectedTraitIdx(idx);
      }
    }
  };

  const triggerFloat = (text: string, color: string) => {
    setFloatLabel({ text, color });
    setTimeout(() => setFloatLabel(null), 1800);
  };

  const handleRoll = () => {
    if (rolling) return;
    setRolling(true);
    setResult(null);
    setFloatLabel(null);

    let ticks = 0;
    const maxTicks = 14;
    animRef.current = setInterval(() => {
      setHopeDice(Math.floor(Math.random() * 12) + 1);
      setFearDice(Math.floor(Math.random() * 12) + 1);
      ticks++;
      if (ticks >= maxTicks) {
        clearInterval(animRef.current!);
        const r = rollDual(totalMod, trait.name);
        setHopeDice(r.hopeRoll);
        setFearDice(r.fearRoll);
        setResult(r);
        setRolling(false);
        onResult(r);

        if (r.outcome === 'critical' || r.outcome === 'hope') {
          onHopeChange(Math.min(MAX_TOKENS, hope + 1));
          setHopeFlash(true);
          setTimeout(() => setHopeFlash(false), 800);
          triggerFloat('+1 Надежда ☀', 'var(--dice-hope)');
        } else if (r.outcome === 'fear') {
          onFearChange(Math.min(MAX_TOKENS, fear + 1));
          setFearFlash(true);
          setTimeout(() => setFearFlash(false), 800);
          triggerFloat('+1 Страх ☽', 'var(--dice-fear)');
        }
      }
    }, 80);
  };

  const spendHope = () => {
    if (hope <= 0) return;
    onHopeChange(hope - 1);
    triggerFloat('−1 Надежда ☀', 'var(--text-secondary)');
  };

  const inputStyle: React.CSSProperties = {
    background: 'var(--bg-item)',
    border: '1px solid var(--border-card)',
    color: 'var(--text-primary)',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'all 0.15s',
  };

  return (
    <div className="flex flex-col gap-5">

      {/* ── Weapon Quick Select ── */}
      {weapons.length > 0 && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-accent)' }}>
            🗡 Оружие (для броска атаки)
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
                Без оружия
              </button>
              {weapons.map(w => (
                <button
                  key={w.id}
                  onClick={() => handleWeaponSelect(w.id)}
                  className="rounded-lg px-2 py-1.5 text-xs font-semibold transition-all text-left"
                  style={selectedWeaponId === w.id ? {
                    border: '1px solid var(--dice-hope)',
                    background: 'var(--dice-bg-hope)',
                    color: 'var(--text-accent)',
                  } : inputStyle}
                >
                  <div className="truncate">{w.name}</div>
                  <div className="text-[10px] opacity-60 mt-0.5 font-mono">{w.diceCount}{w.dieType} · {w.trait}</div>
                </button>
              ))}
            </div>

            {/* Attack hint */}
            {selectedWeapon && (
              <div
                className="rounded-lg px-3 py-2"
                style={{ border: '1px solid var(--dice-border-hope)', background: 'var(--dice-bg-hope)' }}
              >
                <div className="flex items-start gap-2">
                  <span style={{ color: 'var(--text-accent)', fontSize: 16 }} className="shrink-0 mt-0.5">💡</span>
                  <div className="flex flex-col gap-1">
                    <div className="text-xs font-bold" style={{ color: 'var(--text-accent)' }}>{selectedWeapon.name}</div>
                    <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                      {selectedWeapon.attackHint || `Бросок ${selectedWeapon.trait}. Урон: ${selectedWeapon.diceCount}${selectedWeapon.dieType}${selectedWeapon.modifier !== 0 ? (selectedWeapon.modifier > 0 ? ` +${selectedWeapon.modifier}` : ` ${selectedWeapon.modifier}`) : ''}. Дальность: ${selectedWeapon.range}.`}
                    </div>
                    {selectedWeapon.note && (
                      <div className="text-[11px] italic" style={{ color: 'var(--text-muted)' }}>{selectedWeapon.note}</div>
                    )}
                    <div className="flex gap-2 mt-0.5">
                      <span className="text-[10px] font-semibold" style={{ color: 'var(--dice-fear)' }}>{selectedWeapon.range}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>·</span>
                      <span className="text-[10px] font-mono font-bold" style={{ color: 'var(--text-emerald)' }}>
                        {selectedWeapon.diceCount}{selectedWeapon.dieType}{selectedWeapon.modifier !== 0 ? (selectedWeapon.modifier > 0 ? ` +${selectedWeapon.modifier}` : ` ${selectedWeapon.modifier}`) : ''} урона
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Proficiency hint ── */}
      <div
        className="rounded-xl px-4 py-3"
        style={{ border: '1px solid var(--text-emerald)', background: 'rgba(52,211,153,0.05)' }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-emerald)' }}>
            ⚔ Мастерство
          </span>
          <span className="text-2xl font-black" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-emerald)' }}>
            {proficiency}
          </span>
        </div>
        <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          При броске на атаку оружием добавь к результату модификатор черты. Мастерство определяет{' '}
          <span className="font-bold" style={{ color: 'var(--text-emerald)' }}>количество кубиков урона</span> при попадании —
          брось <span className="font-bold" style={{ color: 'var(--text-emerald)' }}>{proficiency} {selectedWeapon ? selectedWeapon.dieType : 'куб.'}</span> урона.
        </div>
        {selectedWeapon && (
          <div
            className="mt-2 rounded-lg px-3 py-2 flex flex-col gap-1.5"
            style={{ background: 'var(--bg-item)', border: '1px solid var(--border-card)' }}
          >
            <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Формула броска атаки</div>
            <div className="text-xs font-mono" style={{ color: 'var(--text-primary)' }}>
              ☀ + ☽ + <span style={{ color: 'var(--text-accent)' }}>{traits[selectedTraitIdx]?.name || '?'} ({traits[selectedTraitIdx]?.modifier >= 0 ? '+' : ''}{traits[selectedTraitIdx]?.modifier})</span>
            </div>
            <div className="text-xs font-mono" style={{ color: 'var(--text-primary)' }}>
              Урон при успехе: <span className="font-bold" style={{ color: 'var(--text-emerald)' }}>
                {proficiency}{selectedWeapon.dieType}{selectedWeapon.modifier !== 0 ? (selectedWeapon.modifier > 0 ? ` +${selectedWeapon.modifier}` : ` ${selectedWeapon.modifier}`) : ''}
              </span>
              <span style={{ color: 'var(--text-muted)' }}> ({proficiency} куб. от мастерства)</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-0.5">
              <span className="px-2 py-0.5 rounded-full text-[10px]" style={{ background: 'var(--bg-tag)', border: '1px solid var(--border-card)', color: 'var(--text-secondary)' }}>
                🎯 Черта: <span className="font-bold" style={{ color: 'var(--text-accent)' }}>{selectedWeapon.trait}</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px]" style={{ background: 'var(--bg-tag)', border: '1px solid var(--border-card)', color: 'var(--text-secondary)' }}>
                📏 <span style={{ color: 'var(--dice-fear)' }}>{selectedWeapon.range}</span>
              </span>
            </div>
          </div>
        )}
        {!selectedWeapon && (
          <div className="mt-2 text-[11px] italic" style={{ color: 'var(--text-muted)' }}>
            Выбери оружие выше — увидишь формулу урона с учётом мастерства
          </div>
        )}
      </div>

      {/* ── Token mini-bar ── */}
      <div
        className="rounded-xl px-4 py-3 flex items-center gap-4"
        style={{ background: 'var(--bg-item)', border: '1px solid var(--border-card)' }}
      >
        {/* Hope */}
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="flex items-center gap-1">
            <span className={`text-base transition-transform duration-300 ${hopeFlash ? 'scale-150' : ''}`}>☀</span>
            <span
              className="text-xl font-black transition-all duration-300"
              style={{ fontFamily: "'Cinzel', serif", color: hopeFlash ? '#fff' : 'var(--dice-hope)', transform: hopeFlash ? 'scale(1.1)' : 'scale(1)' }}
            >
              {hope}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>/{MAX_TOKENS}</span>
          </div>
          <div className="flex gap-0.5 flex-wrap justify-center">
            {Array.from({ length: MAX_TOKENS }).map((_, i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 rounded-full border transition-all duration-150"
                style={i < hope ? {
                  background: 'var(--dice-hope)',
                  borderColor: 'var(--dice-hope)',
                } : {
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border-input)',
                }}
              />
            ))}
          </div>
          <button
            onClick={spendHope}
            disabled={hope === 0}
            className="text-xs font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            style={{ color: 'var(--dice-hope)' }}
          >
            💸 Потратить
          </button>
        </div>

        <div className="w-px h-14" style={{ background: 'var(--border-card)' }} />

        {/* Fear */}
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="flex items-center gap-1">
            <span className={`text-base transition-transform duration-300 ${fearFlash ? 'scale-150' : ''}`}>☽</span>
            <span
              className="text-xl font-black transition-all duration-300"
              style={{ fontFamily: "'Cinzel', serif", color: fearFlash ? '#fff' : 'var(--dice-fear)', transform: fearFlash ? 'scale(1.1)' : 'scale(1)' }}
            >
              {fear}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>/{MAX_TOKENS}</span>
          </div>
          <div className="flex gap-0.5 flex-wrap justify-center">
            {Array.from({ length: MAX_TOKENS }).map((_, i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 rounded-full border transition-all duration-150"
                style={i < fear ? {
                  background: 'var(--dice-fear)',
                  borderColor: 'var(--dice-fear)',
                } : {
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border-input)',
                }}
              />
            ))}
          </div>
          <span className="text-[10px] italic" style={{ color: 'var(--text-muted)' }}>начисляется от бросков</span>
        </div>
      </div>

      {/* ── Trait Selector ── */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-accent)' }}>
          Черта персонажа
        </label>
        <div className="grid grid-cols-3 gap-2">
          {traits.map((t, i) => (
            <button
              key={t.name}
              onClick={() => setSelectedTraitIdx(i)}
              className="rounded-lg px-2 py-2 text-xs font-semibold transition-all duration-200"
              style={i === selectedTraitIdx ? {
                border: '1px solid var(--dice-hope)',
                background: 'var(--dice-bg-hope)',
                color: 'var(--text-accent)',
                boxShadow: `0 4px 16px var(--dice-bg-hope)`,
                outline: selectedWeapon && selectedWeapon.trait === t.name ? '2px solid var(--text-accent)' : 'none',
              } : {
                border: selectedWeapon && selectedWeapon.trait === t.name
                  ? '1px solid var(--dice-border-hope)'
                  : '1px solid var(--border-card)',
                background: 'var(--bg-item)',
                color: 'var(--text-secondary)',
              }}
            >
              <div>{t.name}</div>
              <div
                className="text-base font-bold mt-0.5"
                style={{ color: i === selectedTraitIdx ? 'var(--text-accent)' : 'var(--text-primary)' }}
              >
                {t.modifier >= 0 ? '+' : ''}{t.modifier}
              </div>
              {selectedWeapon && selectedWeapon.trait === t.name && (
                <div className="text-[9px] mt-0.5" style={{ color: 'var(--text-accent)' }}>🗡 оружие</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Extra Modifier ── */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-accent)' }}>
          Дополнительный модификатор
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setExtraMod(m => m - 1)}
            className="w-9 h-9 rounded-lg font-bold text-lg transition-colors"
            style={inputStyle}
          >−</button>
          <div className="flex-1 text-center">
            <span className="text-2xl font-bold" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-primary)' }}>
              {extraMod >= 0 ? '+' : ''}{extraMod}
            </span>
          </div>
          <button
            onClick={() => setExtraMod(m => m + 1)}
            className="w-9 h-9 rounded-lg font-bold text-lg transition-colors"
            style={inputStyle}
          >+</button>
        </div>
        <div className="text-center text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
          Итого: <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>{totalMod >= 0 ? '+' : ''}{totalMod}</span>
          {' '}({trait.name} {trait.modifier >= 0 ? '+' : ''}{trait.modifier} {extraMod >= 0 ? '+' : ''}{extraMod})
        </div>
      </div>

      {/* ── Dice Display ── */}
      <div className="relative flex items-center justify-center gap-6 py-3">
        <div className="flex flex-col items-center gap-1">
          <DiceIcon type="d12" size={90} value={hopeDice} color="hope" glowing={!!result && result.outcome !== 'fear'} />
          <span className="text-xs font-semibold tracking-wide" style={{ color: 'var(--dice-hope)' }}>☀ Надежда</span>
        </div>

        <div className="flex flex-col items-center gap-1 relative">
          <div className="text-3xl font-bold" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-secondary)' }}>+</div>
          {totalMod !== 0 && (
            <div
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{
                color: totalMod > 0 ? 'var(--text-emerald)' : 'var(--text-rose)',
                border: `1px solid ${totalMod > 0 ? 'var(--text-emerald)' : 'var(--text-rose)'}`,
                background: totalMod > 0 ? 'rgba(52,211,153,0.1)' : 'rgba(251,113,133,0.1)',
              }}
            >
              {totalMod > 0 ? '+' : ''}{totalMod}
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-1">
          <DiceIcon type="d12" size={90} value={fearDice} color="fear" glowing={!!result && result.outcome === 'fear'} />
          <span className="text-xs font-semibold tracking-wide" style={{ color: 'var(--dice-fear)' }}>☽ Страх</span>
        </div>

        {/* Floating token label */}
        {floatLabel && (
          <div
            className="absolute -top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-sm font-bold shadow-lg animate-bounce pointer-events-none"
            style={{
              background: 'var(--bg-card)',
              border: `1px solid ${floatLabel.color}`,
              color: floatLabel.color,
              zIndex: 10,
            }}
          >
            {floatLabel.text}
          </div>
        )}
      </div>

      {/* ── Roll Button ── */}
      <button
        onClick={handleRoll}
        disabled={rolling}
        className="w-full py-4 rounded-xl font-bold text-lg tracking-wider transition-all duration-200 active:scale-[0.98]"
        style={{
          fontFamily: "'Cinzel', serif",
          background: rolling
            ? 'var(--bg-item)'
            : 'linear-gradient(135deg, #b45309, #d97706, #f59e0b)',
          color: rolling ? 'var(--text-muted)' : '#1a0a00',
          cursor: rolling ? 'not-allowed' : 'pointer',
          boxShadow: rolling ? 'none' : '0 8px 25px rgba(180,130,20,0.3)',
        }}
      >
        {rolling ? '🎲 Бросок...' : '🎲 Бросить кубики'}
      </button>

      {/* ── Result ── */}
      {result && (
        <div className="rounded-xl p-4" style={getOutcomeCardStyle(result.outcome)}>
          <div className="text-center mb-2">
            <span className="text-2xl mr-2">{OUTCOME_ICON[result.outcome]}</span>
            <span className="text-lg font-bold" style={{ fontFamily: "'Cinzel', serif" }}>
              {getOutcomeLabel(result.outcome)}
            </span>
          </div>

          <div className="flex justify-center items-baseline gap-2 mb-3">
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Результат:</span>
            <span className="text-4xl font-bold" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-primary)' }}>
              {result.total}
            </span>
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              ({result.hopeRoll} + {result.fearRoll}
              {result.modifier !== 0 ? ` ${result.modifier >= 0 ? '+' : ''}${result.modifier}` : ''})
            </span>
          </div>

          <div className="flex justify-center gap-4 text-sm mb-3">
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-lg" style={{ color: 'var(--dice-hope)' }}>☀</span>
              <span className="font-bold text-xl" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-primary)' }}>{result.hopeRoll}</span>
              <span className="text-xs" style={{ color: 'var(--dice-hope)', opacity: 0.7 }}>Надежда</span>
            </div>
            <div className="flex items-center text-lg font-bold" style={{ color: 'var(--text-muted)' }}>+</div>
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-lg" style={{ color: 'var(--dice-fear)' }}>☽</span>
              <span className="font-bold text-xl" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-primary)' }}>{result.fearRoll}</span>
              <span className="text-xs" style={{ color: 'var(--dice-fear)', opacity: 0.7 }}>Страх</span>
            </div>
            {result.modifier !== 0 && (
              <>
                <div className="flex items-center text-lg font-bold" style={{ color: 'var(--text-muted)' }}>
                  {result.modifier >= 0 ? '+' : '−'}
                </div>
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-lg" style={{ color: 'var(--text-emerald)' }}>⚙</span>
                  <span className="font-bold text-xl" style={{ fontFamily: "'Cinzel', serif", color: result.modifier >= 0 ? 'var(--text-emerald)' : 'var(--text-rose)' }}>
                    {Math.abs(result.modifier)}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-emerald)', opacity: 0.7 }}>Мод.</span>
                </div>
              </>
            )}
            <div className="flex items-center text-lg font-bold" style={{ color: 'var(--text-muted)' }}>=</div>
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-lg">✦</span>
              <span className="font-bold text-xl" style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-primary)' }}>{result.total}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Итого</span>
            </div>
          </div>

          <p className="text-xs text-center leading-relaxed italic" style={{ opacity: 0.85, color: 'var(--text-primary)' }}>
            {getOutcomeDescription(result.outcome)}
          </p>

          {/* Token banner */}
          <div className="mt-3 flex gap-2 justify-center">
            {(result.outcome === 'critical' || result.outcome === 'hope') && (
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{ background: 'var(--dice-bg-hope)', border: '1px solid var(--dice-border-hope)' }}
              >
                <span style={{ color: 'var(--dice-hope)' }}>☀</span>
                <span className="text-xs font-bold" style={{ color: 'var(--dice-hope)' }}>+1 Надежда начислена</span>
                <span className="text-sm font-black" style={{ fontFamily: "'Cinzel', serif", color: 'var(--dice-hope)' }}>→ {Math.min(MAX_TOKENS, hope)}</span>
              </div>
            )}
            {result.outcome === 'fear' && (
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{ background: 'var(--dice-bg-fear)', border: '1px solid var(--dice-border-fear)' }}
              >
                <span style={{ color: 'var(--dice-fear)' }}>☽</span>
                <span className="text-xs font-bold" style={{ color: 'var(--dice-fear)' }}>+1 Страх начислен</span>
                <span className="text-sm font-black" style={{ fontFamily: "'Cinzel', serif", color: 'var(--dice-fear)' }}>→ {Math.min(MAX_TOKENS, fear)}</span>
              </div>
            )}
          </div>

          {/* Spend hope */}
          {(result.outcome === 'hope' || result.outcome === 'critical') && hope > 0 && (
            <button
              onClick={spendHope}
              className="mt-2 w-full py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{ border: '1px solid var(--dice-border-hope)', color: 'var(--dice-hope)', background: 'transparent' }}
            >
              💸 Потратить жетон Надежды ({hope} доступно)
            </button>
          )}

          {/* Weapon damage reminder */}
          {selectedWeapon && (
            <div className="mt-2 rounded-lg px-3 py-2" style={{ background: 'var(--bg-item)', border: '1px solid var(--border-card)' }}>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                <span className="font-semibold" style={{ color: 'var(--text-accent)' }}>🗡 {selectedWeapon.name}:</span>
                {' '}при успехе брось{' '}
                <span className="font-mono font-bold" style={{ color: 'var(--text-emerald)' }}>
                  {proficiency}{selectedWeapon.dieType}{selectedWeapon.modifier !== 0 ? (selectedWeapon.modifier > 0 ? ` +${selectedWeapon.modifier}` : ` ${selectedWeapon.modifier}`) : ''}
                </span>{' '}урона
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
