import { useState, useCallback, useRef } from 'react';
import {
  CharacterData, Trait, Weapon, DieType, ArmorSlot,
  TRAITS, CLASSES, ANCESTRIES, COMMUNITIES, ARMOR_PRESETS,
  WEAPON_TEMPLATES, WEAPON_CATEGORIES, ClassEntry, SubclassEntry,
} from '../types';
import { saveCharacter, exportCharacterToJson, importCharacterFromJson } from '../utils/storage';
import { exportCharacterToPdf } from '../utils/pdfExport';

const DIE_TYPES: DieType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'];
const TRAIT_NAMES = TRAITS.map(t => t.name);

interface Props {
  characterId: string | null;
  character: CharacterData;
  onChange: (data: CharacterData) => void;
}

// ── Small helpers ──────────────────────────────────────────────────────

const Section: React.FC<{ title: string; icon: string; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="rounded-xl border border-slate-700/60 bg-slate-800/30 overflow-hidden">
    <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/60 border-b border-slate-700/50">
      <span className="text-base">{icon}</span>
      <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400" style={{ fontFamily: "'Cinzel', serif" }}>
        {title}
      </h3>
    </div>
    <div className="p-3">{children}</div>
  </div>
);

const NumberStepper: React.FC<{
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
  colorClass?: string;
  large?: boolean;
}> = ({ value, min = 0, max = 999, onChange, colorClass = 'text-slate-200', large }) => (
  <div className="flex items-center gap-1">
    <button
      onClick={() => onChange(Math.max(min, value - 1))}
      className="w-7 h-7 rounded-lg bg-slate-700 border border-slate-600 text-slate-300 font-bold hover:bg-slate-600 transition-colors text-sm shrink-0"
    >−</button>
    <span className={`${large ? 'text-2xl w-12' : 'text-base w-9'} text-center font-bold ${colorClass}`}
      style={large ? { fontFamily: "'Cinzel', serif" } : {}}>
      {value}
    </span>
    <button
      onClick={() => onChange(Math.min(max, value + 1))}
      className="w-7 h-7 rounded-lg bg-slate-700 border border-slate-600 text-slate-300 font-bold hover:bg-slate-600 transition-colors text-sm shrink-0"
    >+</button>
  </div>
);

const BarTrack: React.FC<{
  current: number;
  max: number;
  color: string;
  bgColor: string;
  onCurrentChange: (v: number) => void;
  onMaxChange: (v: number) => void;
}> = ({ current, max, color, bgColor, onCurrentChange, onMaxChange }) => {
  const pips = Math.max(max, 1);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: pips }).map((_, i) => (
          <button
            key={i}
            onClick={() => onCurrentChange(i < current ? i : i + 1)}
            className={`w-5 h-5 rounded-sm border transition-all duration-150 ${
              i < current
                ? `${color} border-transparent`
                : `bg-slate-700/50 ${bgColor}`
            }`}
            title={`${i + 1}/${max}`}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span>Текущее:</span>
        <NumberStepper value={current} min={0} max={max} onChange={onCurrentChange} colorClass="text-slate-300" />
        <span className="ml-1">Макс:</span>
        <NumberStepper value={max} min={1} max={20} onChange={onMaxChange} colorClass="text-slate-400" />
      </div>
    </div>
  );
};

// ── Custom class dialog with subclasses ───────────────────────────────

const AddCustomClassDialog: React.FC<{
  onAdd: (entry: { name: string; subclasses: string[] }) => void;
  onClose: () => void;
}> = ({ onAdd, onClose }) => {
  const [name, setName] = useState('');
  const [subInput, setSubInput] = useState('');
  const [subs, setSubs] = useState<string[]>([]);

  const addSub = () => {
    const v = subInput.trim();
    if (v && !subs.includes(v)) { setSubs(s => [...s, v]); setSubInput(''); }
  };

  const handleAdd = () => {
    if (!name.trim()) return;
    onAdd({ name: name.trim(), subclasses: subs });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.75)' }}>
      <div className="w-full max-w-sm rounded-2xl border border-amber-500/30 bg-slate-900 p-5 shadow-2xl">
        <h3 className="text-sm font-bold text-amber-300 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>✦ Добавить свой класс</h3>

        <label className="text-xs text-slate-400 uppercase tracking-wide mb-1 block">Название класса</label>
        <input
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Escape') onClose(); }}
          placeholder="Название класса..."
          className="w-full rounded-lg bg-slate-800 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 mb-3"
        />

        <label className="text-xs text-slate-400 uppercase tracking-wide mb-1 block">Подклассы (необязательно)</label>
        <div className="flex gap-2 mb-2">
          <input
            value={subInput}
            onChange={e => setSubInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') addSub(); }}
            placeholder="Название подкласса..."
            className="flex-1 rounded-lg bg-slate-800 border border-slate-600 text-slate-200 text-sm px-3 py-1.5 focus:outline-none focus:border-purple-400/60 placeholder-slate-600"
          />
          <button
            onClick={addSub}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-800/50 border border-purple-600/40 text-purple-300 hover:bg-purple-700/50 transition-all"
          >+ Добавить</button>
        </div>
        {subs.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {subs.map(s => (
              <span key={s} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-purple-900/30 border border-purple-600/30 text-purple-300">
                {s}
                <button onClick={() => setSubs(prev => prev.filter(x => x !== s))} className="text-purple-500 hover:text-red-400 ml-0.5">✕</button>
              </span>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={handleAdd}
            disabled={!name.trim()}
            className="flex-1 py-2 rounded-lg text-xs font-bold text-slate-900 transition-all disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg, #b45309, #d97706)' }}
          >
            Добавить класс
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg text-xs font-semibold border border-slate-600 text-slate-400 hover:text-slate-200 transition-all"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Simple custom dialog (ancestry) ────────────────────────────────────

const AddSimpleDialog: React.FC<{
  title: string;
  placeholder: string;
  onAdd: (value: string) => void;
  onClose: () => void;
}> = ({ title, placeholder, onAdd, onClose }) => {
  const [value, setValue] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div className="w-full max-w-sm rounded-2xl border border-amber-500/30 bg-slate-900 p-5 shadow-2xl">
        <h3 className="text-sm font-bold text-amber-300 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>{title}</h3>
        <input
          autoFocus
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && value.trim()) { onAdd(value.trim()); onClose(); } if (e.key === 'Escape') onClose(); }}
          placeholder={placeholder}
          className="w-full rounded-lg bg-slate-800 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 mb-3"
        />
        <div className="flex gap-2">
          <button
            onClick={() => { if (value.trim()) { onAdd(value.trim()); onClose(); } }}
            className="flex-1 py-2 rounded-lg text-xs font-bold text-slate-900 transition-all"
            style={{ background: 'linear-gradient(135deg, #b45309, #d97706)' }}
          >
            Добавить
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg text-xs font-semibold border border-slate-600 text-slate-400 hover:text-slate-200 transition-all"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main component ─────────────────────────────────────────────────────

export const CharacterSheet: React.FC<Props> = ({ characterId, character, onChange }) => {
  const [saved, setSaved] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<'main' | 'combat' | 'weapons' | 'bio'>('main');
  const [importError, setImportError] = useState<string | null>(null);
  const [importOk, setImportOk] = useState(false);
  const [showCustomClassDialog, setShowCustomClassDialog] = useState(false);
  const [showCustomAncestryDialog, setShowCustomAncestryDialog] = useState(false);
  const [weaponTab, setWeaponTab] = useState<string>('Ближнее');
  const importInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // All classes: official + custom
  const customClassEntries: ClassEntry[] = (character.customClasses ?? []).map(c => ({
    name: c.name,
    subclasses: c.subclasses.map((s: string) => ({ name: s } as SubclassEntry)),
    isCustom: true,
  }));
  const allClasses: ClassEntry[] = [...CLASSES, ...customClassEntries];

  // Derived: current class subclasses
  const currentClassObj = allClasses.find(c => c.name === character.class);
  const subclasses = currentClassObj?.subclasses ?? [];

  const set = useCallback(<K extends keyof CharacterData>(key: K, value: CharacterData[K]) => {
    onChange({ ...character, [key]: value });
  }, [character, onChange]);

  const handleSave = () => {
    saveCharacter(character, characterId || undefined);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExportJson = () => {
    exportCharacterToJson(character);
  };

  const handleExportPdf = async () => {
    setPdfLoading(true);
    try {
      await exportCharacterToPdf(character);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    importCharacterFromJson(
      file,
      (data) => {
        onChange(data);
        setImportOk(true);
        setTimeout(() => setImportOk(false), 2500);
      },
      (msg) => {
        setImportError(msg);
        setTimeout(() => setImportError(null), 4000);
      },
    );
    e.target.value = '';
  };

  // Avatar upload
  const handleAvatarClick = () => avatarInputRef.current?.click();
  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') set('avatarUrl', result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateTrait = (idx: number, delta: number) => {
    const updated = character.traits.map((t: Trait, i: number) =>
      i === idx ? { ...t, modifier: Math.max(-5, Math.min(5, t.modifier + delta)) } : t
    );
    set('traits', updated);
  };

  // Custom class management
  const addCustomClass = (entry: { name: string; subclasses: string[] }) => {
    const customs = character.customClasses ?? [];
    if (!customs.find(c => c.name === entry.name) && !CLASSES.find(c => c.name === entry.name)) {
      onChange({ ...character, customClasses: [...customs, entry], class: entry.name, subclass: '' });
    }
  };

  const removeCustomClass = (name: string) => {
    const customs = (character.customClasses ?? []).filter(c => c.name !== name);
    const newClass = character.class === name ? '' : character.class;
    onChange({ ...character, customClasses: customs, class: newClass, subclass: newClass === '' ? '' : character.subclass });
  };

  // Custom ancestry management
  const addCustomAncestry = (name: string) => {
    const customs = character.customAncestries ?? [];
    if (!customs.includes(name) && !ANCESTRIES.find(a => a.name === name)) {
      onChange({ ...character, customAncestries: [...customs, name], ancestry: name });
    }
  };

  const removeCustomAncestry = (name: string) => {
    const customs = (character.customAncestries ?? []).filter(a => a !== name);
    const newAncestry = character.ancestry === name ? '' : character.ancestry;
    onChange({ ...character, customAncestries: customs, ancestry: newAncestry });
  };

  // Class change handler — fixes the broken state update
  const handleClassChange = (val: string) => {
    onChange({ ...character, class: val, subclass: '' });
  };

  // Weapon from template
  const addWeaponFromTemplate = (template: typeof WEAPON_TEMPLATES[0]) => {
    const w: Weapon = {
      id: Date.now().toString(),
      name: template.name,
      isCustom: false,
      dieType: template.dieType,
      diceCount: template.diceCount,
      modifier: template.modifier,
      trait: template.trait,
      range: template.range,
      note: template.feature,
      attackHint: template.attackHint,
    };
    set('weapons', [...character.weapons, w]);
  };

  const addCustomWeapon = () => {
    const w: Weapon = {
      id: Date.now().toString(),
      name: 'Новое оружие',
      isCustom: true,
      dieType: 'd6',
      diceCount: 1,
      modifier: 0,
      trait: 'Финес',
      range: 'Ближний (вплотную)',
      note: '',
      attackHint: '',
    };
    set('weapons', [...character.weapons, w]);
  };

  const updateWeapon = (id: string, patch: Partial<Weapon>) => {
    set('weapons', character.weapons.map((w: Weapon) => w.id === id ? { ...w, ...patch } : w));
  };

  const removeWeapon = (id: string) => {
    set('weapons', character.weapons.filter((w: Weapon) => w.id !== id));
  };

  const updateExperience = (idx: number, val: string) => {
    const updated = [...character.experiences];
    updated[idx] = val;
    set('experiences', updated);
  };

  const SECTIONS = [
    { id: 'main', label: 'Основное', icon: '🧑' },
    { id: 'combat', label: 'Бой', icon: '⚔' },
    { id: 'weapons', label: 'Оружие', icon: '🗡' },
    { id: 'bio', label: 'Биография', icon: '📖' },
  ] as const;

  return (
    <div className="flex flex-col gap-4">

      {/* Custom dialogs */}
      {showCustomClassDialog && (
        <AddCustomClassDialog
          onAdd={addCustomClass}
          onClose={() => setShowCustomClassDialog(false)}
        />
      )}
      {showCustomAncestryDialog && (
        <AddSimpleDialog
          title="✦ Добавить свою родословную"
          placeholder="Название родословной..."
          onAdd={addCustomAncestry}
          onClose={() => setShowCustomAncestryDialog(false)}
        />
      )}

      {/* Hidden inputs */}
      <input ref={importInputRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImportFile} />
      <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarFile} />

      {/* Section tabs */}
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-800/60 p-1">
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`rounded-lg py-2 flex flex-col items-center gap-0.5 transition-all duration-200 ${
              activeSection === s.id
                ? 'bg-amber-500/20 text-amber-300'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="text-base">{s.icon}</span>
            <span className="text-[10px] font-semibold tracking-wide">{s.label}</span>
          </button>
        ))}
      </div>

      {/* ── MAIN section ── */}
      {activeSection === 'main' && (
        <div className="flex flex-col gap-3">

          {/* Avatar + Name row */}
          <Section title="Личность" icon="✦">
            <div className="flex flex-col gap-3">

              {/* Avatar */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAvatarClick}
                  className="relative shrink-0 group"
                  title="Загрузить аватар"
                >
                  <div
                    className="w-20 h-20 rounded-xl overflow-hidden border-2 border-slate-600 group-hover:border-amber-400/60 transition-colors"
                    style={{ background: 'linear-gradient(135deg, rgba(251,191,36,0.1), rgba(168,85,247,0.1))' }}
                  >
                    {character.avatarUrl ? (
                      <img
                        src={character.avatarUrl}
                        alt="Аватар"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                        <span className="text-2xl text-slate-600">🧑</span>
                        <span className="text-[9px] text-slate-600">Фото</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 rounded-xl flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs text-white font-semibold">📷</span>
                  </div>
                </button>

                <div className="flex-1 flex flex-col gap-2">
                  <div>
                    <label className="text-xs text-amber-400 uppercase tracking-widest font-semibold block mb-1">Имя</label>
                    <input
                      value={character.name}
                      onChange={e => set('name', e.target.value)}
                      placeholder="Имя персонажа..."
                      className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold block mb-1">Местоимения</label>
                    <input
                      value={character.pronouns}
                      onChange={e => set('pronouns', e.target.value)}
                      placeholder="он/она/они..."
                      className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600"
                    />
                  </div>
                </div>
              </div>

              {character.avatarUrl && (
                <button
                  onClick={() => set('avatarUrl', '')}
                  className="text-xs text-slate-600 hover:text-red-400 transition-colors text-left"
                >
                  ✕ Удалить фото
                </button>
              )}

              {/* Class */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Класс</label>
                  <button
                    onClick={() => setShowCustomClassDialog(true)}
                    className="text-[10px] text-amber-500 hover:text-amber-300 transition-colors font-semibold"
                  >
                    + Свой класс
                  </button>
                </div>
                <select
                  value={character.class}
                  onChange={e => handleClassChange(e.target.value)}
                  className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-2 py-2 focus:outline-none focus:border-amber-400/60"
                >
                  <option value="">— Выбрать класс —</option>
                  <optgroup label="Официальные классы">
                    {CLASSES.map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </optgroup>
                  {(character.customClasses ?? []).length > 0 && (
                    <optgroup label="Пользовательские классы">
                      {(character.customClasses ?? []).map(c => (
                        <option key={c.name} value={c.name}>{c.name} ✦</option>
                      ))}
                    </optgroup>
                  )}
                </select>
                {/* Custom class chips */}
                {(character.customClasses ?? []).length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(character.customClasses ?? []).map(c => (
                      <span key={c.name} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-900/30 border border-amber-600/30 text-amber-400">
                        {c.name}
                        {c.subclasses.length > 0 && (
                          <span className="text-amber-600 ml-0.5">({c.subclasses.length})</span>
                        )}
                        <button onClick={() => removeCustomClass(c.name)} className="text-amber-600 hover:text-red-400 transition-colors ml-0.5">✕</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Subclass */}
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold block mb-1">Подкласс</label>
                {subclasses.length > 0 ? (
                  <select
                    value={character.subclass}
                    onChange={e => set('subclass', e.target.value)}
                    className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-2 py-2 focus:outline-none focus:border-amber-400/60"
                  >
                    <option value="">— Выбрать подкласс —</option>
                    {subclasses.map(s => (
                      <option key={s.name} value={s.name}>
                        {s.name}{s.description ? ` — ${s.description}` : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={character.subclass}
                    onChange={e => set('subclass', e.target.value)}
                    placeholder={character.class ? 'Введите подкласс...' : 'Сначала выберите класс...'}
                    disabled={!character.class}
                    className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-400 text-sm px-2 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 disabled:opacity-40"
                  />
                )}
              </div>

              {/* Ancestry */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Родословная</label>
                  <button
                    onClick={() => setShowCustomAncestryDialog(true)}
                    className="text-[10px] text-amber-500 hover:text-amber-300 transition-colors font-semibold"
                  >
                    + Своя родословная
                  </button>
                </div>
                <select
                  value={character.ancestry}
                  onChange={e => set('ancestry', e.target.value)}
                  className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-2 py-2 focus:outline-none focus:border-amber-400/60"
                >
                  <option value="">— Выбрать родословную —</option>
                  <optgroup label="Официальные родословные">
                    {ANCESTRIES.map(a => (
                      <option key={a.name} value={a.name}>{a.name}</option>
                    ))}
                  </optgroup>
                  {(character.customAncestries ?? []).length > 0 && (
                    <optgroup label="Пользовательские родословные">
                      {(character.customAncestries ?? []).map(a => (
                        <option key={a} value={a}>{a} ✦</option>
                      ))}
                    </optgroup>
                  )}
                </select>
                {/* Show description if official */}
                {character.ancestry && (() => {
                  const found = ANCESTRIES.find(a => a.name === character.ancestry);
                  return found?.description ? (
                    <p className="text-[11px] text-slate-500 mt-1 italic px-1">{found.description}</p>
                  ) : null;
                })()}
                {/* Custom ancestry chips */}
                {(character.customAncestries ?? []).length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(character.customAncestries ?? []).map(a => (
                      <span key={a} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-purple-900/30 border border-purple-600/30 text-purple-400">
                        {a}
                        <button onClick={() => removeCustomAncestry(a)} className="text-purple-600 hover:text-red-400 transition-colors ml-0.5">✕</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Community */}
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold block mb-1">Сообщество</label>
                <select
                  value={character.community}
                  onChange={e => set('community', e.target.value)}
                  className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-2 py-2 focus:outline-none focus:border-amber-400/60"
                >
                  <option value="">— Выбрать сообщество —</option>
                  {COMMUNITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Level + XP */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold block mb-1">Уровень</label>
                  <NumberStepper value={character.level} min={1} max={10} onChange={v => set('level', v)} colorClass="text-amber-300" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold block mb-1">Опыт (XP)</label>
                  <NumberStepper value={character.xp} min={0} max={9} onChange={v => set('xp', v)} colorClass="text-emerald-400" />
                </div>
              </div>
            </div>
          </Section>

          {/* Traits */}
          <Section title="Черты" icon="⭐">
            <div className="grid grid-cols-1 gap-1.5">
              {character.traits.map((trait: Trait, i: number) => (
                <div
                  key={trait.name}
                  className="flex items-center gap-3 rounded-lg bg-slate-700/40 border border-slate-700 px-3 py-2"
                >
                  <span className="flex-1 text-sm font-semibold text-slate-200">{trait.name}</span>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateTrait(i, -1)}
                      className="w-7 h-7 rounded-md bg-slate-700 border border-slate-600 text-slate-300 font-bold hover:bg-slate-600 transition-colors text-sm">−</button>
                    <span className={`w-10 text-center font-bold text-base ${
                      trait.modifier > 0 ? 'text-emerald-400' : trait.modifier < 0 ? 'text-red-400' : 'text-slate-400'
                    }`} style={{ fontFamily: "'Cinzel', serif" }}>
                      {trait.modifier > 0 ? '+' : ''}{trait.modifier}
                    </span>
                    <button onClick={() => updateTrait(i, 1)}
                      className="w-7 h-7 rounded-md bg-slate-700 border border-slate-600 text-slate-300 font-bold hover:bg-slate-600 transition-colors text-sm">+</button>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => set('traits', TRAITS.map(t => ({ ...t })))}
              className="mt-2 text-xs text-slate-500 hover:text-slate-400 underline transition-colors"
            >
              Сбросить все черты
            </button>
          </Section>

          {/* Experiences */}
          <Section title="Опыт персонажа" icon="📋">
            <div className="flex flex-col gap-2">
              <p className="text-xs text-slate-500">Уникальные навыки и опыты, которые могут добавить бонус к броскам</p>
              {character.experiences.map((exp: string, i: number) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    value={exp}
                    onChange={e => updateExperience(i, e.target.value)}
                    placeholder={`Опыт ${i + 1} (напр. «Вырос в горах»)`}
                    className="flex-1 rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600"
                  />
                  {character.experiences.length > 1 && (
                    <button
                      onClick={() => set('experiences', character.experiences.filter((_: string, j: number) => j !== i))}
                      className="text-slate-600 hover:text-red-400 transition-colors text-sm w-6 shrink-0"
                    >✕</button>
                  )}
                </div>
              ))}
              {character.experiences.length < 6 && (
                <button
                  onClick={() => set('experiences', [...character.experiences, ''])}
                  className="text-xs text-amber-500 hover:text-amber-400 underline text-left transition-colors"
                >
                  + Добавить опыт
                </button>
              )}
            </div>
          </Section>

          {/* Appearance */}
          <Section title="Внешность" icon="🎭">
            <textarea
              value={character.appearance}
              onChange={e => set('appearance', e.target.value)}
              placeholder="Опишите внешность вашего персонажа..."
              rows={3}
              className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 resize-none"
            />
          </Section>
        </div>
      )}

      {/* ── COMBAT section ── */}
      {activeSection === 'combat' && (
        <div className="flex flex-col gap-3">
          <Section title="Здоровье (HP)" icon="❤️">
            <BarTrack
              current={character.hpCurrent}
              max={character.hpMax}
              color="bg-rose-500"
              bgColor="border-rose-800"
              onCurrentChange={v => set('hpCurrent', v)}
              onMaxChange={v => set('hpMax', Math.max(v, character.hpCurrent))}
            />
          </Section>

          <Section title="Стресс" icon="🌀">
            <BarTrack
              current={character.stressCurrent}
              max={character.stressMax}
              color="bg-purple-500"
              bgColor="border-purple-800"
              onCurrentChange={v => set('stressCurrent', v)}
              onMaxChange={v => set('stressMax', v)}
            />
            <p className="text-xs text-slate-600 mt-2">При максимальном стрессе — Сломлен (Broken)</p>
          </Section>

          <Section title="Надежда" icon="☀">
            <div className="flex flex-wrap gap-1 mb-2">
              {Array.from({ length: character.hopeMax }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => set('hopeCurrent', i < character.hopeCurrent ? i : i + 1)}
                  className={`w-5 h-5 rounded-sm border transition-all duration-150 ${
                    i < character.hopeCurrent
                      ? 'bg-amber-400 border-transparent'
                      : 'bg-slate-700/50 border-amber-800'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Текущая:</span>
              <NumberStepper value={character.hopeCurrent} min={0} max={character.hopeMax} onChange={v => set('hopeCurrent', v)} colorClass="text-amber-300" />
              <span className="ml-1">Макс:</span>
              <NumberStepper value={character.hopeMax} min={1} max={12} onChange={v => set('hopeMax', v)} colorClass="text-amber-500" />
            </div>
          </Section>

          {/* Armor from dropdown */}
          <Section title="Броня и пороги урона" icon="🛡">
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold block mb-1">Выбрать броню</label>
                <select
                  value={character.armorName ?? ''}
                  onChange={e => {
                    const name = e.target.value;
                    if (!name) {
                      onChange({ ...character, armorName: '', armorSlot: 'none', armorScore: 0, armorCurrent: 0, majorThreshold: 5, severeThreshold: 10 });
                      return;
                    }
                    const preset = ARMOR_PRESETS.find(p => p.name === name);
                    if (preset) {
                      onChange({
                        ...character,
                        armorName: preset.name,
                        armorSlot: preset.slot as ArmorSlot,
                        armorScore: preset.score,
                        armorCurrent: preset.score,
                        majorThreshold: preset.major,
                        severeThreshold: preset.severe,
                      });
                    }
                  }}
                  className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-2 py-2 focus:outline-none focus:border-amber-400/60"
                >
                  <option value="">— Без брони —</option>
                  <optgroup label="Лёгкая броня">
                    {ARMOR_PRESETS.filter(p => p.slot === 'light').map(p => (
                      <option key={p.name} value={p.name}>{p.name} (Счёт {p.score}, Major {p.major}, Severe {p.severe})</option>
                    ))}
                  </optgroup>
                  <optgroup label="Средняя броня">
                    {ARMOR_PRESETS.filter(p => p.slot === 'medium').map(p => (
                      <option key={p.name} value={p.name}>{p.name} (Счёт {p.score}, Major {p.major}, Severe {p.severe})</option>
                    ))}
                  </optgroup>
                  <optgroup label="Тяжёлая броня">
                    {ARMOR_PRESETS.filter(p => p.slot === 'heavy').map(p => (
                      <option key={p.name} value={p.name}>{p.name} (Счёт {p.score}, Major {p.major}, Severe {p.severe})</option>
                    ))}
                  </optgroup>
                </select>

                {/* Selected armor info */}
                {character.armorName && (() => {
                  const preset = ARMOR_PRESETS.find(p => p.name === character.armorName);
                  return preset ? (
                    <div className="mt-2 rounded-lg bg-slate-700/30 border border-slate-700 px-3 py-2 text-[11px] text-slate-400">
                      <span className="text-slate-300 font-semibold">{preset.label}</span>
                      {preset.feature && <span className="ml-2 text-amber-400/80">· {preset.feature}</span>}
                    </div>
                  ) : null;
                })()}
              </div>

              {/* Armor score + current */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold block mb-1">Счёт брони (макс)</label>
                  <NumberStepper value={character.armorScore} min={0} max={10} onChange={v => set('armorScore', v)} colorClass="text-sky-300" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold block mb-1">Текущая броня</label>
                  <NumberStepper value={character.armorCurrent} min={0} max={character.armorScore} onChange={v => set('armorCurrent', v)} colorClass="text-sky-400" />
                </div>
              </div>

              {/* Damage thresholds */}
              <div>
                <label className="text-xs text-amber-400 uppercase tracking-wide font-semibold block mb-1.5">
                  Пороги урона
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-orange-600/40 bg-orange-900/20 p-2">
                    <div className="flex items-center gap-1 mb-1">
                      <span className="text-sm">⚠️</span>
                      <span className="text-xs font-bold text-orange-300">Значительный</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mb-2 leading-tight">
                      Урон ≥ порога: потеря 2 HP или 1 Стресс
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => set('majorThreshold', Math.max(1, character.majorThreshold - 1))}
                        className="w-6 h-6 rounded bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold hover:bg-slate-600 transition-colors">−</button>
                      <span className="flex-1 text-center font-black text-orange-300 text-lg" style={{ fontFamily: "'Cinzel', serif" }}>
                        {character.majorThreshold}
                      </span>
                      <button onClick={() => set('majorThreshold', Math.min(character.severeThreshold - 1, character.majorThreshold + 1))}
                        className="w-6 h-6 rounded bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold hover:bg-slate-600 transition-colors">+</button>
                    </div>
                  </div>
                  <div className="rounded-lg border border-red-600/40 bg-red-900/20 p-2">
                    <div className="flex items-center gap-1 mb-1">
                      <span className="text-sm">💀</span>
                      <span className="text-xs font-bold text-red-300">Серьёзный</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mb-2 leading-tight">
                      Урон ≥ порога: потеря 3 HP + 1 Стресс
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => set('severeThreshold', Math.max(character.majorThreshold + 1, character.severeThreshold - 1))}
                        className="w-6 h-6 rounded bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold hover:bg-slate-600 transition-colors">−</button>
                      <span className="flex-1 text-center font-black text-red-300 text-lg" style={{ fontFamily: "'Cinzel', serif" }}>
                        {character.severeThreshold}
                      </span>
                      <button onClick={() => set('severeThreshold', Math.min(50, character.severeThreshold + 1))}
                        className="w-6 h-6 rounded bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold hover:bg-slate-600 transition-colors">+</button>
                    </div>
                  </div>
                </div>

                {/* Visual threshold bar */}
                <div className="mt-3">
                  <div className="text-[10px] text-slate-600 mb-1">Шкала урона</div>
                  <div className="relative h-5 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
                    <div
                      className="absolute left-0 top-0 h-full bg-emerald-700/50 flex items-center justify-center"
                      style={{ width: `${Math.min(100, (character.majorThreshold / (character.severeThreshold + 5)) * 100)}%` }}
                    >
                      <span className="text-[9px] text-emerald-300 font-bold px-1">Незначит.</span>
                    </div>
                    <div
                      className="absolute top-0 h-full bg-orange-700/50 flex items-center justify-center"
                      style={{
                        left: `${Math.min(100, (character.majorThreshold / (character.severeThreshold + 5)) * 100)}%`,
                        width: `${Math.min(100, ((character.severeThreshold - character.majorThreshold) / (character.severeThreshold + 5)) * 100)}%`
                      }}
                    >
                      <span className="text-[9px] text-orange-300 font-bold px-1">Значит.</span>
                    </div>
                    <div
                      className="absolute top-0 right-0 h-full bg-red-700/50 flex items-center justify-center"
                      style={{ width: `${Math.min(100, (5 / (character.severeThreshold + 5)) * 100)}%` }}
                    >
                      <span className="text-[9px] text-red-300 font-bold px-1">Серьёзн.</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-600 mt-0.5">
                    <span>0</span>
                    <span className="text-orange-500">{character.majorThreshold}</span>
                    <span className="text-red-500">{character.severeThreshold}</span>
                    <span>∞</span>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* Stats */}
          <Section title="Характеристики" icon="📊">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col items-center gap-1 rounded-lg bg-slate-700/40 border border-slate-700 p-2">
                <span className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Мастерство</span>
                <NumberStepper value={character.proficiency} min={1} max={6} onChange={v => set('proficiency', v)} colorClass="text-emerald-400" />
                <span className="text-[10px] text-slate-600">бонус к атаке</span>
              </div>
              <div className="flex flex-col items-center gap-1 rounded-lg bg-slate-700/40 border border-slate-700 p-2">
                <span className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Уклонение</span>
                <NumberStepper value={character.evasion} min={0} max={25} onChange={v => set('evasion', v)} colorClass="text-sky-400" />
                <span className="text-[10px] text-slate-600">сложность атаки</span>
              </div>
            </div>
            <div className="mt-2">
              <div className="rounded-lg bg-emerald-900/20 border border-emerald-700/40 px-3 py-2 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400">⚔ Мастерство</span>
                  <p className="text-[10px] text-slate-500 mt-0.5">Количество кубиков урона при успешной атаке оружием</p>
                </div>
                <span className="text-2xl font-black text-emerald-300" style={{ fontFamily: "'Cinzel', serif" }}>
                  {character.proficiency}
                </span>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <label className="text-xs text-slate-500 uppercase tracking-wide font-semibold shrink-0">Золото</label>
              <NumberStepper value={character.gold} min={0} max={9999} onChange={v => set('gold', v)} colorClass="text-amber-400" />
            </div>
          </Section>

          <Section title="Снаряжение & Инвентарь" icon="🎒">
            <textarea
              value={character.inventory}
              onChange={e => set('inventory', e.target.value)}
              placeholder="Предметы, зелья, инструменты..."
              rows={4}
              className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 resize-none"
            />
          </Section>
        </div>
      )}

      {/* ── WEAPONS section ── */}
      {activeSection === 'weapons' && (
        <div className="flex flex-col gap-3">
          {/* Class features */}
          <Section title="Способности класса" icon="✨">
            <textarea
              value={character.classFeatures}
              onChange={e => set('classFeatures', e.target.value)}
              placeholder="Способности, черты и умения вашего класса..."
              rows={4}
              className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 resize-none"
            />
          </Section>

          <Section title="Карты домена" icon="🃏">
            <textarea
              value={character.domainCards}
              onChange={e => set('domainCards', e.target.value)}
              placeholder="Активные карты домена и их эффекты..."
              rows={3}
              className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 resize-none"
            />
          </Section>

          {/* Add weapon from list */}
          <Section title="Добавить оружие из списка" icon="⚒">
            {/* Category tabs */}
            <div className="flex gap-1 mb-3 rounded-lg bg-slate-800/60 p-1">
              {WEAPON_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setWeaponTab(cat)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    weaponTab === cat
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
              {WEAPON_TEMPLATES.filter(w => w.category === weaponTab).map(template => {
                const alreadyAdded = character.weapons.some(w => w.name === template.name && !w.isCustom);
                return (
                  <div
                    key={template.name}
                    className="rounded-lg border border-slate-700 bg-slate-800/40 p-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-bold text-amber-300">{template.name}</span>
                          <span className="text-[10px] text-emerald-400 font-mono font-bold">{template.diceCount}{template.dieType}</span>
                          <span className="text-[10px] text-slate-500">{template.trait}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 leading-relaxed">{template.feature}</div>
                        <div className="text-[10px] text-purple-400 mt-0.5">{template.range}</div>
                        <div className="text-[10px] text-amber-500/70 mt-0.5 italic leading-tight">{template.attackHint}</div>
                      </div>
                      <button
                        onClick={() => addWeaponFromTemplate(template)}
                        disabled={alreadyAdded}
                        className={`shrink-0 text-xs px-2.5 py-1.5 rounded-lg font-bold transition-all ${
                          alreadyAdded
                            ? 'bg-slate-700/60 border border-slate-600 text-slate-600 cursor-not-allowed'
                            : 'bg-amber-500/20 border border-amber-500/40 text-amber-400 hover:bg-amber-500/30 active:scale-95'
                        }`}
                      >
                        {alreadyAdded ? '✓' : '+'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={addCustomWeapon}
              className="mt-2 w-full text-xs px-3 py-2 rounded-lg bg-slate-700/60 border border-slate-600 text-slate-400 hover:text-amber-300 hover:border-amber-500/40 transition-all font-semibold"
            >
              + Своё оружие (кастомное)
            </button>
          </Section>

          {/* Weapons list */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">Моё оружие ({character.weapons.length})</p>
            </div>

            {character.weapons.length === 0 && (
              <div className="text-center py-8 text-slate-600">
                <div className="text-4xl mb-2">🗡</div>
                <p className="text-sm">Нет оружия — добавь выше</p>
              </div>
            )}

            {character.weapons.map((w: Weapon) => (
              <div
                key={w.id}
                className="rounded-xl border border-slate-700/60 bg-slate-800/40 overflow-hidden mb-2"
              >
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/60 border-b border-slate-700/50">
                  <input
                    value={w.name}
                    onChange={e => updateWeapon(w.id, { name: e.target.value })}
                    className="flex-1 bg-transparent text-sm font-bold text-amber-300 focus:outline-none placeholder-slate-600"
                    placeholder="Название оружия"
                    readOnly={!w.isCustom}
                  />
                  {w.isCustom && (
                    <span className="text-[10px] text-slate-600 font-semibold px-1.5 py-0.5 rounded bg-slate-700 border border-slate-600">
                      кастом
                    </span>
                  )}
                  <button
                    onClick={() => removeWeapon(w.id)}
                    className="text-slate-600 hover:text-red-400 transition-colors text-sm px-1"
                  >✕</button>
                </div>
                <div className="p-3 flex flex-col gap-2">
                  {w.isCustom ? (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-xs text-slate-500 block mb-1">Кубик</label>
                          <select
                            value={w.dieType}
                            onChange={e => updateWeapon(w.id, { dieType: e.target.value as DieType })}
                            className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-xs px-2 py-1.5 focus:outline-none"
                          >
                            {DIE_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 block mb-1">Кол-во</label>
                          <NumberStepper value={w.diceCount} min={1} max={10} onChange={v => updateWeapon(w.id, { diceCount: v })} colorClass="text-slate-200" />
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 block mb-1">Бонус</label>
                          <div className="flex items-center gap-1">
                            <button onClick={() => updateWeapon(w.id, { modifier: Math.max(-5, w.modifier - 1) })}
                              className="w-6 h-6 rounded bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold hover:bg-slate-600 transition-colors">−</button>
                            <span className={`w-8 text-center text-sm font-bold ${w.modifier > 0 ? 'text-emerald-400' : w.modifier < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                              {w.modifier > 0 ? '+' : ''}{w.modifier}
                            </span>
                            <button onClick={() => updateWeapon(w.id, { modifier: Math.min(10, w.modifier + 1) })}
                              className="w-6 h-6 rounded bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold hover:bg-slate-600 transition-colors">+</button>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-slate-500 block mb-1">Черта</label>
                          <select
                            value={w.trait}
                            onChange={e => updateWeapon(w.id, { trait: e.target.value })}
                            className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-xs px-2 py-1.5 focus:outline-none"
                          >
                            {TRAIT_NAMES.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 block mb-1">Дальность</label>
                          <input
                            value={w.range}
                            onChange={e => updateWeapon(w.id, { range: e.target.value })}
                            placeholder="Ближний / Дальний..."
                            className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-xs px-2 py-1.5 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 block mb-1">Подсказка атаки</label>
                        <input
                          value={w.attackHint ?? ''}
                          onChange={e => updateWeapon(w.id, { attackHint: e.target.value })}
                          placeholder="Описание атаки для подсказки на броске..."
                          className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-xs px-2 py-1.5 focus:outline-none focus:border-amber-400/60 placeholder-slate-600"
                        />
                      </div>
                    </>
                  ) : (
                     /* Read-only for template weapons */
                     <div className="flex flex-col gap-1">
                       <div className="flex gap-3 text-xs">
                         <span className="text-slate-500">Урон:</span>
                         <span className="text-emerald-400 font-mono font-bold">
                           {character.proficiency}{w.dieType}{w.modifier !== 0 ? (w.modifier > 0 ? ` +${w.modifier}` : ` ${w.modifier}`) : ''}
                         </span>
                         <span className="text-slate-500 text-[10px]">({character.proficiency} куб. от Мастерства)</span>
                       </div>
                       <div className="flex gap-3 text-xs">
                         <span className="text-slate-500">Черта:</span>
                         <span className="text-amber-400">{w.trait}</span>
                         <span className="text-purple-400 ml-auto">{w.range}</span>
                       </div>
                       {w.note && <div className="text-[11px] text-slate-500 italic">{w.note}</div>}
                       {w.attackHint && (
                         <div className="text-[11px] text-amber-400/70 italic mt-0.5">💡 {w.attackHint}</div>
                       )}
                     </div>
                   )}

                  {/* Formula */}
                   <div className="rounded-lg bg-emerald-950/30 border border-emerald-800/40 px-3 py-2">
                     <div className="text-[10px] text-emerald-600 uppercase tracking-wider mb-1">Урон при попадании (Мастерство {character.proficiency})</div>
                     <div className="text-xs font-mono">
                       <span className="text-emerald-400 font-bold">{character.proficiency}{w.dieType}{w.modifier !== 0 ? (w.modifier > 0 ? ` + ${w.modifier}` : ` − ${Math.abs(w.modifier)}`) : ''}</span>
                       <span className="text-slate-500 ml-2">· Черта: {w.trait} · {w.range}</span>
                     </div>
                   </div>
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">Особые свойства / заметки</label>
                    <input
                      value={w.note}
                      onChange={e => updateWeapon(w.id, { note: e.target.value })}
                      placeholder="Свойства, особенности, условия..."
                      className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-xs px-2 py-1.5 focus:outline-none focus:border-amber-400/60 placeholder-slate-600"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── BIO section ── */}
      {activeSection === 'bio' && (
        <div className="flex flex-col gap-3">
          <Section title="Предыстория" icon="📜">
            <textarea
              value={character.background}
              onChange={e => set('background', e.target.value)}
              placeholder="История персонажа, откуда он родом, что его привело к приключениям..."
              rows={5}
              className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 resize-none"
            />
          </Section>

          <Section title="Связи" icon="🤝">
            <textarea
              value={character.bonds}
              onChange={e => set('bonds', e.target.value)}
              placeholder="Отношения с другими персонажами, союзники, враги, важные связи..."
              rows={4}
              className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 resize-none"
            />
          </Section>

          <Section title="Заметки" icon="✏️">
            <textarea
              value={character.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Любые заметки, квесты, предметы, важные сведения..."
              rows={5}
              className="w-full rounded-lg bg-slate-700/60 border border-slate-600 text-slate-200 text-sm px-3 py-2 focus:outline-none focus:border-amber-400/60 placeholder-slate-600 resize-none"
            />
          </Section>
        </div>
      )}

      {/* Import/Export feedback */}
      {importOk && (
        <div className="flex items-center gap-2 rounded-xl px-4 py-3 bg-emerald-900/40 border border-emerald-500/40 text-emerald-300 text-sm">
          <span className="text-lg">✓</span>
          <span>Персонаж успешно загружен из файла!</span>
        </div>
      )}
      {importError && (
        <div className="flex items-center gap-2 rounded-xl px-4 py-3 bg-red-900/40 border border-red-500/40 text-red-300 text-sm">
          <span className="text-lg">⚠</span>
          <span>{importError}</span>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col gap-2">
        <button
          onClick={handleSave}
          className={`w-full rounded-xl py-3 font-bold text-sm tracking-wider uppercase transition-all duration-300 active:scale-95 ${
            saved
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
              : 'text-slate-900 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30'
          }`}
          style={saved ? {} : {
            background: 'linear-gradient(135deg, #b45309, #d97706, #f59e0b)',
            fontFamily: "'Cinzel', serif",
          }}
        >
          {saved ? '✓ Сохранено!' : '💾 Сохранить персонажа'}
        </button>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleExportPdf}
            disabled={pdfLoading}
            title="Экспорт в PDF — лист персонажа в стиле Daggerheart"
            className="col-span-2 rounded-xl py-2.5 font-bold text-xs tracking-wider uppercase transition-all duration-200 active:scale-95 bg-rose-900/40 border border-rose-600/50 text-rose-300 hover:bg-rose-800/50 hover:text-rose-200 hover:border-rose-500/70 disabled:opacity-50 disabled:cursor-wait"
          >
            {pdfLoading ? '⏳ Генерация...' : '📄 Экспорт PDF'}
          </button>

          <button
            onClick={handleExportJson}
            title="Скачать лист персонажа как JSON-файл (бэкап)"
            className="col-span-1 rounded-xl py-2.5 font-bold text-xs tracking-wider uppercase transition-all duration-200 active:scale-95 bg-slate-700/80 border border-slate-600 text-slate-300 hover:bg-slate-600/80 hover:text-amber-300 hover:border-amber-500/40"
          >
            📤 JSON
          </button>
        </div>

        <button
          onClick={handleImportClick}
          title="Загрузить лист персонажа из JSON-файла"
          className="w-full rounded-xl py-2.5 font-bold text-xs tracking-wider uppercase transition-all duration-200 active:scale-95 bg-slate-800/60 border border-slate-700 text-slate-400 hover:bg-slate-700/60 hover:text-purple-300 hover:border-purple-500/40"
        >
          📥 Импорт из JSON
        </button>
      </div>

      <p className="text-center text-xs text-slate-600">
        💡 PDF — лист в стиле Daggerheart · JSON — полный бэкап данных
      </p>
    </div>
  );
};
