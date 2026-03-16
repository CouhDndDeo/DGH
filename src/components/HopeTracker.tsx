import { useState, useEffect, useRef } from 'react';

interface TokenEvent {
  id: number;
  type: 'hope' | 'fear';
  delta: number;
  reason: string;
  time: Date;
}

interface Props {
  hope: number;
  fear: number;
  onHopeChange: (v: number) => void;
  onFearChange: (v: number) => void;
}

const MAX = 12;
let eventCounter = 0;

export const HopeTracker: React.FC<Props> = ({ hope, fear, onHopeChange, onFearChange }) => {
  const [log, setLog] = useState<TokenEvent[]>([]);
  const [flashHope, setFlashHope] = useState(false);
  const [flashFear, setFlashFear] = useState(false);
  const prevHope = useRef(hope);
  const prevFear = useRef(fear);

  useEffect(() => {
    if (prevHope.current !== hope) {
      const delta = hope - prevHope.current;
      if (delta !== 0) {
        addLog('hope', delta, delta > 0 ? 'Бросок / начислено' : 'Потрачено');
        if (delta > 0) { setFlashHope(true); setTimeout(() => setFlashHope(false), 700); }
      }
      prevHope.current = hope;
    }
  }, [hope]);

  useEffect(() => {
    if (prevFear.current !== fear) {
      const delta = fear - prevFear.current;
      if (delta !== 0) {
        addLog('fear', delta, delta > 0 ? 'Бросок / начислено' : 'Снято');
        if (delta > 0) { setFlashFear(true); setTimeout(() => setFlashFear(false), 700); }
      }
      prevFear.current = fear;
    }
  }, [fear]);

  const addLog = (type: 'hope' | 'fear', delta: number, reason: string) => {
    setLog(prev => [
      { id: ++eventCounter, type, delta, reason, time: new Date() },
      ...prev.slice(0, 29),
    ]);
  };

  const changeHope = (delta: number) => {
    const next = Math.max(0, Math.min(MAX, hope + delta));
    if (next !== hope) onHopeChange(next);
  };

  const changeFear = (delta: number) => {
    const next = Math.max(0, Math.min(MAX, fear + delta));
    if (next !== fear) onFearChange(next);
  };

  const formatTime = (d: Date) =>
    d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const btnBase: React.CSSProperties = {
    background: 'var(--bg-item)',
    border: '1px solid var(--border-card)',
    color: 'var(--text-secondary)',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'all 0.15s',
  };

  return (
    <div className="flex flex-col gap-4">

      {/* Info */}
      <div
        className="rounded-xl px-4 py-3 text-xs leading-relaxed"
        style={{
          background: 'var(--dice-bg-hope)',
          border: '1px solid var(--dice-border-hope)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="font-bold mb-1" style={{ color: 'var(--text-accent)' }}>✦ Жетоны Надежды и Страха</div>
        Жетоны <span style={{ color: 'var(--dice-hope)', fontWeight: 600 }}>Надежды</span> зарабатывают и тратят игроки — они начисляются автоматически при броске с Надеждой или Критическом успехе.
        Жетоны <span style={{ color: 'var(--dice-fear)', fontWeight: 600 }}>Страха</span> получает Мастер при броске с Поражением.
      </div>

      {/* ── Hope ── */}
      <div
        className="rounded-xl p-4 transition-all duration-300"
        style={{
          background: 'var(--bg-item)',
          border: flashHope
            ? '1px solid var(--dice-hope)'
            : '1px solid var(--border-card)',
          boxShadow: flashHope ? '0 0 16px var(--dice-bg-hope)' : 'none',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className={`text-2xl transition-transform duration-300 ${flashHope ? 'scale-150' : ''}`}>☀</span>
            <div>
              <div className="text-sm font-bold" style={{ color: 'var(--dice-hope)' }}>Надежда</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Жетоны игроков</div>
            </div>
            <span
              className={`text-3xl font-black ml-2 transition-all duration-300`}
              style={{ fontFamily: "'Cinzel', serif", color: 'var(--dice-hope)' }}
            >
              {hope}
            </span>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>/ {MAX}</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => changeHope(-1)} disabled={hope === 0}
              className="w-8 h-8 font-bold text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              style={btnBase}>−</button>
            <button onClick={() => changeHope(+1)} disabled={hope === MAX}
              className="w-8 h-8 font-bold text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              style={{ ...btnBase, background: 'var(--dice-bg-hope)', border: '1px solid var(--dice-border-hope)', color: 'var(--dice-hope)' }}>+</button>
          </div>
        </div>

        <div className="flex gap-1.5 flex-wrap mb-3">
          {Array.from({ length: MAX }).map((_, i) => (
            <button
              key={i}
              onClick={() => onHopeChange(i < hope ? i : i + 1)}
              className="w-7 h-7 rounded-full border-2 transition-all duration-150 text-xs font-bold"
              style={i < hope ? {
                background: 'var(--dice-hope)',
                borderColor: 'var(--dice-hope)',
                color: 'var(--bg-page)',
                transform: 'scale(1.1)',
              } : {
                background: 'var(--bg-card)',
                borderColor: 'var(--border-input)',
                color: 'var(--text-muted)',
              }}
            >
              {i < hope ? '✦' : ''}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button onClick={() => changeHope(-1)} disabled={hope === 0}
            className="flex-1 py-2 rounded-lg text-xs font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            style={{ border: '1px solid var(--dice-border-hope)', color: 'var(--dice-hope)', background: 'transparent' }}>
            💸 Потратить жетон
          </button>
          <button onClick={() => changeHope(+1)} disabled={hope === MAX}
            className="flex-1 py-2 rounded-lg text-xs font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            style={{ border: '1px solid var(--dice-border-hope)', color: 'var(--dice-hope)', background: 'transparent' }}>
            ✦ Добавить +1
          </button>
        </div>
      </div>

      {/* ── Fear ── */}
      <div
        className="rounded-xl p-4 transition-all duration-300"
        style={{
          background: 'var(--bg-item)',
          border: flashFear
            ? '1px solid var(--dice-fear)'
            : '1px solid var(--border-card)',
          boxShadow: flashFear ? '0 0 16px var(--dice-bg-fear)' : 'none',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className={`text-2xl transition-transform duration-300 ${flashFear ? 'scale-150' : ''}`}>☽</span>
            <div>
              <div className="text-sm font-bold" style={{ color: 'var(--dice-fear)' }}>Страх</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Жетоны Мастера</div>
            </div>
            <span
              className="text-3xl font-black ml-2 transition-all duration-300"
              style={{ fontFamily: "'Cinzel', serif", color: 'var(--dice-fear)' }}
            >
              {fear}
            </span>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>/ {MAX}</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => changeFear(-1)} disabled={fear === 0}
              className="w-8 h-8 font-bold text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              style={btnBase}>−</button>
            <button onClick={() => changeFear(+1)} disabled={fear === MAX}
              className="w-8 h-8 font-bold text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              style={{ ...btnBase, background: 'var(--dice-bg-fear)', border: '1px solid var(--dice-border-fear)', color: 'var(--dice-fear)' }}>+</button>
          </div>
        </div>

        <div className="flex gap-1.5 flex-wrap mb-3">
          {Array.from({ length: MAX }).map((_, i) => (
            <button
              key={i}
              onClick={() => onFearChange(i < fear ? i : i + 1)}
              className="w-7 h-7 rounded-full border-2 transition-all duration-150 text-xs font-bold"
              style={i < fear ? {
                background: 'var(--dice-fear)',
                borderColor: 'var(--dice-fear)',
                color: '#fff',
                transform: 'scale(1.1)',
              } : {
                background: 'var(--bg-card)',
                borderColor: 'var(--border-input)',
                color: 'var(--text-muted)',
              }}
            >
              {i < fear ? '☽' : ''}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button onClick={() => changeFear(-1)} disabled={fear === 0}
            className="flex-1 py-2 rounded-lg text-xs font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            style={{ border: '1px solid var(--dice-border-fear)', color: 'var(--dice-fear)', background: 'transparent' }}>
            🎭 Использовать
          </button>
          <button onClick={() => changeFear(+1)} disabled={fear === MAX}
            className="flex-1 py-2 rounded-lg text-xs font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            style={{ border: '1px solid var(--dice-border-fear)', color: 'var(--dice-fear)', background: 'transparent' }}>
            ☽ Добавить +1
          </button>
        </div>
      </div>

      {/* Quick reset */}
      <div className="flex gap-2">
        <button
          onClick={() => { onHopeChange(0); onFearChange(0); }}
          className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors"
          style={{ border: '1px solid var(--border-card)', color: 'var(--text-secondary)', background: 'transparent' }}
        >
          ↺ Сбросить всё
        </button>
        <button
          onClick={() => onFearChange(0)}
          disabled={fear === 0}
          className="flex-1 py-2 rounded-lg text-xs font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          style={{ border: '1px solid var(--dice-border-fear)', color: 'var(--dice-fear)', background: 'transparent' }}
        >
          ☽ Сбросить Страх
        </button>
      </div>

      {/* Log */}
      {log.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
              История жетонов
            </span>
            <button
              onClick={() => setLog([])}
              className="text-xs transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              очистить
            </button>
          </div>
          <div className="flex flex-col gap-1 max-h-44 overflow-y-auto pr-1">
            {log.map(ev => (
              <div
                key={ev.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
                style={{
                  background: ev.type === 'hope' ? 'var(--dice-bg-hope)' : 'var(--dice-bg-fear)',
                  border: `1px solid ${ev.type === 'hope' ? 'var(--dice-border-hope)' : 'var(--dice-border-fear)'}`,
                }}
              >
                <span style={{ color: ev.type === 'hope' ? 'var(--dice-hope)' : 'var(--dice-fear)' }}>
                  {ev.type === 'hope' ? '☀' : '☽'}
                </span>
                <span className="font-bold w-8" style={{ color: ev.delta > 0 ? 'var(--text-emerald)' : 'var(--text-rose)' }}>
                  {ev.delta > 0 ? '+' : ''}{ev.delta}
                </span>
                <span className="flex-1" style={{ color: 'var(--text-secondary)' }}>{ev.reason}</span>
                <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>{formatTime(ev.time)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
