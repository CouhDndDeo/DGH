import { useState, useRef } from 'react';
import { SavedCharacter, loadCharacters, deleteCharacter, importCharacterFromJson, saveCharacter } from '../utils/storage';
import { DEFAULT_CHARACTER, CharacterData } from '../types';
import { useTheme } from '../theme';

interface Props {
  onSelect: (id: string, data: CharacterData) => void;
  onNew: () => void;
}

export const CharacterSelect: React.FC<Props> = ({ onSelect, onNew }) => {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  const [characters, setCharacters] = useState<SavedCharacter[]>(loadCharacters);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importOk, setImportOk] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => importInputRef.current?.click();

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    importCharacterFromJson(
      file,
      (data) => {
        const saved = saveCharacter(data);
        setCharacters(loadCharacters());
        setImportOk(true);
        setTimeout(() => {
          setImportOk(false);
          onSelect(saved.id, data);
        }, 1200);
      },
      (msg) => {
        setImportError(msg);
        setTimeout(() => setImportError(null), 4000);
      },
    );
    e.target.value = '';
  };

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      deleteCharacter(id);
      setCharacters(loadCharacters());
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
    }
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative theme-transition"
      style={{ background: 'var(--bg-grad)', color: 'var(--text-primary)' }}
    >
      {/* BG orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, var(--orb-1), transparent 65%)', filter: 'blur(60px)' }} />
        <div className="absolute top-1/2 -right-40 w-96 h-96 rounded-full"
          style={{ background: 'radial-gradient(circle, var(--orb-2), transparent 65%)', filter: 'blur(60px)' }} />
        <div className="absolute -bottom-20 left-1/4 w-80 h-80 rounded-full"
          style={{ background: 'radial-gradient(circle, var(--orb-3), transparent 65%)', filter: 'blur(60px)' }} />
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggle}
        className="fixed top-4 right-4 z-50 dh-btn-ghost w-9 h-9 flex items-center justify-center text-sm"
        title={isDark ? 'Светлая тема' : 'Тёмная тема'}
      >
        {isDark ? '☀️' : '🌙'}
      </button>

      <div className="relative z-10 w-full max-w-md">

        {/* ── Logo ── */}
        <div className="text-center mb-8">
          {/* Decorative line */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px flex-1" style={{ background: 'var(--border-card)' }} />
            <span style={{ color: 'var(--star-color)', fontSize: '0.75rem' }}>✦</span>
            <div className="h-px flex-1" style={{ background: 'var(--border-card)' }} />
          </div>

          <h1 className="app-title text-4xl tracking-[0.18em] leading-none mb-2">
            DAGGERHEART
          </h1>

          <div className="flex items-center justify-center gap-3 mt-3 mb-1">
            <div className="h-px flex-1" style={{ background: 'var(--border-card)' }} />
            <span style={{ color: 'var(--star-color)', fontSize: '0.75rem' }}>✦</span>
            <div className="h-px flex-1" style={{ background: 'var(--border-card)' }} />
          </div>

          <p className="app-subtitle mt-2">
            Карманный помощник
          </p>
          <p
            className="text-[10px] tracking-[0.18em] uppercase mt-1 font-medium"
            style={{ color: 'var(--title-sub)', opacity: 0.7, fontFamily: "'Cinzel', serif" }}
          >
            от команды «Диванное ДнД»
          </p>
        </div>

        {/* ── Character list card ── */}
        <div className="dh-card p-5 mb-3">
          <h2
            className="text-xs font-bold tracking-[0.15em] uppercase mb-4 pb-3 font-cinzel"
            style={{
              color: 'var(--text-secondary)',
              borderBottom: '1px solid var(--border-card)',
            }}
          >
            🧑 Персонажи
          </h2>

          {characters.length === 0 ? (
            <div className="text-center py-10">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3"
                style={{ background: 'var(--bg-item)', border: '1px solid var(--border-card)' }}
              >
                🎲
              </div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                Нет сохранённых персонажей
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Создайте своего первого героя!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {characters.map(c => (
                <div
                  key={c.id}
                  className="rounded-xl overflow-hidden"
                  style={{ border: '1px solid var(--border-card)', background: 'var(--bg-item)' }}
                >
                  <button
                    onClick={() => onSelect(c.id, { ...DEFAULT_CHARACTER, ...c.data })}
                    className="w-full flex items-center gap-3 px-4 py-3 transition-all text-left group"
                    style={{ background: 'transparent' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-item-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    {/* Avatar */}
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-base font-bold shrink-0 overflow-hidden font-cinzel"
                      style={{
                        background: 'var(--bg-badge)',
                        border: '1px solid var(--border-accent)',
                        color: 'var(--text-accent)',
                      }}
                    >
                      {c.data.avatarUrl ? (
                        <img src={c.data.avatarUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        (c.data.name || '?')[0].toUpperCase()
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                          {c.data.name || 'Безымянный герой'}
                        </span>
                        {c.data.level ? (
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded-md shrink-0 font-medium"
                            style={{
                              background: 'var(--bg-badge)',
                              color: 'var(--text-accent)',
                              border: '1px solid var(--border-accent)',
                            }}
                          >
                            Ур.{c.data.level}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {c.data.class && (
                          <span className="text-xs font-medium" style={{ color: 'var(--text-purple)' }}>
                            {c.data.class}
                          </span>
                        )}
                        {c.data.class && c.data.ancestry && (
                          <span className="text-xs" style={{ color: 'var(--border-strong)' }}>·</span>
                        )}
                        {c.data.ancestry && (
                          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {c.data.ancestry}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
                        {formatDate(c.savedAt)}
                      </div>
                    </div>

                    <span
                      className="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: 'var(--text-accent)' }}
                    >▶</span>
                  </button>

                  {/* Delete bar */}
                  <div style={{ borderTop: '1px solid var(--border-card)' }} className="flex">
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="flex-1 py-1.5 text-xs transition-all"
                      style={{
                        color: confirmDelete === c.id ? '#f87171' : 'var(--text-muted)',
                        background: confirmDelete === c.id ? 'rgba(239,68,68,0.08)' : 'transparent',
                      }}
                    >
                      {confirmDelete === c.id ? '⚠ Удалить? (нажмите ещё раз)' : '🗑 Удалить'}
                    </button>
                    {confirmDelete === c.id && (
                      <button
                        onClick={() => setConfirmDelete(null)}
                        className="px-3 py-1.5 text-xs"
                        style={{
                          color: 'var(--text-muted)',
                          borderLeft: '1px solid var(--border-card)',
                        }}
                      >
                        Отмена
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hidden import input */}
        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleImportFile}
        />

        {/* Feedback */}
        {importOk && (
          <div
            className="flex items-center gap-2 rounded-xl px-4 py-3 mb-3 text-sm font-medium"
            style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.25)', color: '#34d399' }}
          >
            ✓ Персонаж загружен! Открываем лист…
          </div>
        )}
        {importError && (
          <div
            className="flex items-center gap-2 rounded-xl px-4 py-3 mb-3 text-sm"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}
          >
            ⚠ {importError}
          </div>
        )}

        {/* ── Actions ── */}
        <button
          onClick={onNew}
          className="dh-btn-primary w-full py-4 text-sm mb-2"
        >
          ✦ Новый персонаж
        </button>

        <button
          onClick={handleImportClick}
          className="dh-btn-ghost w-full py-3 text-sm font-medium tracking-wide"
        >
          📥 Загрузить из JSON
        </button>

        <p
          className="text-center text-[10px] mt-4 tracking-wide"
          style={{ color: 'var(--text-muted)', opacity: 0.5 }}
        >
          Данные хранятся локально в вашем браузере
        </p>
      </div>
    </div>
  );
};
