import { useState, useEffect } from 'react';
import { Trait, RollHistoryItem, DualRollResult, DamageRollResult, CharacterData, DEFAULT_CHARACTER } from './types';
import { DualRollPanel } from './components/DualRollPanel';
import { DamageRollPanel } from './components/DamageRollPanel';
import { RollHistory } from './components/RollHistory';
import { HopeTracker } from './components/HopeTracker';
import { RulesPanel } from './components/RulesPanel';
import { CharacterSelect } from './components/CharacterSelect';
import { CharacterSheet } from './components/CharacterSheet';
import { loadActiveCharacter, saveCharacter } from './utils/storage';
import { useTheme } from './theme';

type Tab = 'roll' | 'damage' | 'sheet' | 'tracker' | 'rules' | 'history';
type AppScreen = 'select' | 'play';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'roll',    label: 'Бросок',   icon: '⚖' },
  { id: 'damage',  label: 'Урон',     icon: '⚔' },
  { id: 'sheet',   label: 'Персонаж', icon: '🧑' },
  { id: 'tracker', label: 'Надежда',  icon: '☀' },
  { id: 'rules',   label: 'Правила',  icon: '📖' },
  { id: 'history', label: 'История',  icon: '📜' },
];

export function App() {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  const [screen, setScreen] = useState<AppScreen>('select');
  const [tab, setTab] = useState<Tab>('roll');

  const [characterId, setCharacterId] = useState<string | null>(null);
  const [character, setCharacter] = useState<CharacterData>(DEFAULT_CHARACTER);

  const [history, setHistory] = useState<RollHistoryItem[]>([]);
  const [hope, setHope] = useState(0);
  const [fear, setFear] = useState(0);
  const [lastDualResult, setLastDualResult] = useState<DualRollResult | null>(null);

  useEffect(() => {
    const active = loadActiveCharacter();
    if (active) {
      setCharacterId(active.id);
      setCharacter(active.data);
      setHope(active.data.hopeCurrent ?? 0);
      setScreen('play');
    }
  }, []);

  useEffect(() => {
    if (screen !== 'play' || !characterId) return;
    const timer = setTimeout(() => {
      saveCharacter({ ...character, hopeCurrent: hope }, characterId);
    }, 800);
    return () => clearTimeout(timer);
  }, [character, hope, characterId, screen]);

  const traits: Trait[] = character.traits;

  const handleSelectCharacter = (id: string, data: CharacterData) => {
    setCharacterId(id);
    setCharacter(data);
    setHope(data.hopeCurrent ?? 0);
    setFear(0);
    setHistory([]);
    setLastDualResult(null);
    setTab('roll');
    setScreen('play');
  };

  const handleNewCharacter = () => {
    setCharacterId(null);
    setCharacter({ ...DEFAULT_CHARACTER });
    setHope(0);
    setFear(0);
    setHistory([]);
    setLastDualResult(null);
    setTab('sheet');
    setScreen('play');
  };

  const handleCharacterChange = (data: CharacterData) => {
    setCharacter(data);
    setHope(data.hopeCurrent ?? hope);
  };

  const handleDualResult = (result: DualRollResult) => {
    setLastDualResult(result);
    setHistory(h => [...h, { type: 'dual', data: result }]);
  };

  const handleDamageResult = (result: DamageRollResult) => {
    setHistory(h => [...h, { type: 'damage', data: result }]);
  };

  if (screen === 'select') {
    return (
      <CharacterSelect
        onSelect={handleSelectCharacter}
        onNew={handleNewCharacter}
      />
    );
  }

  const displayName = character.name || 'Безымянный герой';
  const displayClass = character.class || '';

  return (
    <div
      className="min-h-screen relative overflow-hidden theme-transition"
      style={{ background: 'var(--bg-grad)', color: 'var(--text-primary)' }}
    >
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full"
          style={{ background: 'radial-gradient(circle, var(--orb-1), transparent 70%)', filter: 'blur(48px)' }} />
        <div className="absolute top-1/3 -right-32 w-80 h-80 rounded-full"
          style={{ background: 'radial-gradient(circle, var(--orb-2), transparent 70%)', filter: 'blur(48px)' }} />
        <div className="absolute -bottom-20 left-1/3 w-72 h-72 rounded-full"
          style={{ background: 'radial-gradient(circle, var(--orb-3), transparent 70%)', filter: 'blur(48px)' }} />
      </div>

      <div className="relative z-10 max-w-md mx-auto min-h-screen flex flex-col">

        {/* ── Header ── */}
        <header className="px-4 pt-4 pb-3">

          {/* Top row */}
          <div className="flex items-center gap-2 mb-3">

            {/* Back button */}
            <button
              onClick={() => setScreen('select')}
              className="dh-btn-ghost w-8 h-8 flex items-center justify-center text-xs shrink-0"
              title="Сменить персонажа"
            >
              ◀
            </button>

            {/* Title block */}
            <div className="flex-1 flex flex-col items-center">
              <div className="flex items-center gap-2">
                <span className="app-title-star">✦</span>
                <h1 className="app-title text-lg leading-none tracking-[0.15em]">
                  DAGGERHEART
                </h1>
                <span className="app-title-star">✦</span>
              </div>
              <p className="app-subtitle mt-0.5">
                Карманный помощник · Диванное ДнД
              </p>
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggle}
              className="dh-btn-ghost w-8 h-8 flex items-center justify-center text-sm shrink-0"
              title={isDark ? 'Светлая тема' : 'Тёмная тема'}
            >
              {isDark ? '☀️' : '🌙'}
            </button>
          </div>

          {/* Character strip */}
          <div
            className="rounded-xl px-3 py-2.5 flex items-center gap-3"
            style={{
              background: 'var(--bg-strip)',
              border: '1px solid var(--border-card)',
            }}
          >
            {/* Avatar */}
            <div
              className="w-9 h-9 rounded-full overflow-hidden shrink-0"
              style={{ border: '1px solid var(--border-accent)' }}
            >
              {character.avatarUrl ? (
                <img src={character.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-sm font-bold font-cinzel"
                  style={{
                    background: 'var(--bg-badge)',
                    color: 'var(--text-accent)',
                  }}
                >
                  {displayName[0]?.toUpperCase() ?? '?'}
                </div>
              )}
            </div>

            {/* Name & class */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                  {displayName}
                </span>
                {character.level > 0 && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-md shrink-0 font-medium"
                    style={{
                      background: 'var(--bg-badge)',
                      color: 'var(--text-accent)',
                      border: '1px solid var(--border-accent)',
                    }}
                  >
                    Ур.{character.level}
                  </span>
                )}
              </div>
              {displayClass && (
                <div className="text-xs truncate mt-0.5" style={{ color: 'var(--text-purple)' }}>
                  {displayClass}{character.subclass ? ` · ${character.subclass}` : ''}
                </div>
              )}
            </div>

            {/* Stats mini */}
            <div className="flex flex-col items-end gap-1 shrink-0">
              <div className="flex items-center gap-1">
                <span style={{ color: 'var(--text-rose)', fontSize: 10 }}>❤</span>
                <span className="text-xs font-semibold" style={{ color: 'var(--text-rose)' }}>
                  {character.hpCurrent}
                  <span style={{ color: 'var(--text-muted)' }}>/{character.hpMax}</span>
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span style={{ color: 'var(--dice-hope)', fontSize: 10 }}>☀</span>
                <span className="text-xs font-semibold" style={{ color: 'var(--dice-hope)' }}>{hope}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: 10 }} className="mx-0.5">·</span>
                <span style={{ color: 'var(--dice-fear)', fontSize: 10 }}>☽</span>
                <span className="text-xs font-semibold" style={{ color: 'var(--dice-fear)' }}>{fear}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Last result quick bar */}
        {tab !== 'roll' && tab !== 'damage' && lastDualResult && (
          <div
            className="mx-4 mb-2 px-3 py-2 rounded-xl flex items-center gap-3"
            style={{
              background: 'var(--bg-item)',
              border: '1px solid var(--border-card)',
            }}
          >
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Последний бросок:</span>
            <span className="text-xs font-bold" style={{
              color: lastDualResult.outcome === 'critical' ? 'var(--text-accent)'
                : lastDualResult.outcome === 'hope' ? 'var(--text-sky)'
                : 'var(--text-purple)',
            }}>
              {lastDualResult.outcome === 'critical' ? '✦' : lastDualResult.outcome === 'hope' ? '☀' : '☽'}
              {' '}{lastDualResult.total}
            </span>
            <span className="text-xs ml-auto" style={{ color: 'var(--text-muted)' }}>{lastDualResult.traitName}</span>
          </div>
        )}

        {/* Content */}
        <main className="flex-1 px-4 pb-2">
          <div className="dh-card p-5">

            {/* Tab header */}
            <div
              className="flex items-center gap-2 mb-5 pb-3"
              style={{ borderBottom: '1px solid var(--border-card)' }}
            >
              <span className="text-lg">{TABS.find(t => t.id === tab)?.icon}</span>
              <h2
                className="text-xs font-bold tracking-[0.15em] uppercase font-cinzel"
                style={{ color: 'var(--text-secondary)' }}
              >
                {TABS.find(t => t.id === tab)?.label}
              </h2>
              {tab === 'sheet' && characterId && (
                <span className="ml-auto text-[10px]" style={{ color: 'var(--text-emerald)', opacity: 0.7 }}>
                  ● автосохранение
                </span>
              )}
            </div>

            {tab === 'roll' && (
              <DualRollPanel
                traits={traits}
                weapons={character.weapons}
                onResult={handleDualResult}
                hope={hope}
                fear={fear}
                onHopeChange={setHope}
                onFearChange={setFear}
                proficiency={character.proficiency ?? 1}
              />
            )}
            {tab === 'damage' && (
              <DamageRollPanel
                onResult={handleDamageResult}
                weapons={character.weapons}
                proficiency={character.proficiency ?? 1}
              />
            )}
            {tab === 'sheet' && (
              <CharacterSheet
                characterId={characterId}
                character={character}
                onChange={handleCharacterChange}
              />
            )}
            {tab === 'tracker' && (
              <HopeTracker
                hope={hope}
                fear={fear}
                onHopeChange={setHope}
                onFearChange={setFear}
              />
            )}
            {tab === 'rules' && <RulesPanel />}
            {tab === 'history' && (
              <RollHistory history={history} onClear={() => setHistory([])} />
            )}
          </div>
        </main>

        {/* Bottom nav */}
        <nav
          className="sticky bottom-0 px-3 pb-4 pt-2"
          style={{ background: 'var(--bg-nav-grad)' }}
        >
          <div
            className="rounded-2xl p-1.5 grid grid-cols-6 gap-1"
            style={{
              background: 'var(--bg-nav)',
              backdropFilter: 'blur(20px)',
              border: '1px solid var(--border-nav)',
              boxShadow: 'var(--shadow-nav)',
            }}
          >
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`nav-tab${tab === t.id ? ' active' : ''}`}
              >
                <span className="text-base leading-none">{t.icon}</span>
                <span className="text-[9px] font-semibold tracking-wide leading-none">{t.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
