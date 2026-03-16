import { RollHistoryItem } from '../types';
import { getOutcomeLabel } from '../utils/dice';

interface Props {
  history: RollHistoryItem[];
  onClear: () => void;
}

const OUTCOME_ICON: Record<string, string> = {
  critical: '✦',
  hope: '☀',
  fear: '☽',
  none: '',
};

export const RollHistory: React.FC<Props> = ({ history, onClear }) => {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-4xl mb-3" style={{ opacity: 0.3 }}>🎲</div>
        <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
          История бросков пуста.<br />Сделайте первый бросок!
        </p>
      </div>
    );
  }

  const getOutcomeStyle = (outcome: string): React.CSSProperties => {
    if (outcome === 'critical') return { background: 'var(--dice-bg-hope)', border: '1px solid var(--dice-border-hope)', color: 'var(--text-accent)' };
    if (outcome === 'hope') return { background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.3)', color: 'var(--text-sky)' };
    if (outcome === 'fear') return { background: 'var(--dice-bg-fear)', border: '1px solid var(--dice-border-fear)', color: 'var(--dice-fear)' };
    return { background: 'var(--bg-tag)', border: '1px solid var(--border-card)', color: 'var(--text-muted)' };
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--text-muted)' }}>
          {history.length} {history.length === 1 ? 'бросок' : history.length < 5 ? 'броска' : 'бросков'}
        </span>
        <button
          onClick={onClear}
          className="text-xs underline transition-colors"
          style={{ color: 'var(--text-muted)' }}
        >
          Очистить
        </button>
      </div>

      <div className="flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
        {[...history].reverse().map((item, idx) => {
          const time = new Date(item.data.timestamp);
          const timeStr = time.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

          if (item.type === 'dual') {
            const d = item.data;
            return (
              <div
                key={idx}
                className="rounded-lg px-3 py-2.5"
                style={{ background: 'var(--bg-item)', border: '1px solid var(--border-card)' }}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {d.traitName}
                    </span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                      style={getOutcomeStyle(d.outcome)}
                    >
                      {OUTCOME_ICON[d.outcome]} {getOutcomeLabel(d.outcome)}
                    </span>
                  </div>
                  <span
                    className="text-2xl font-bold"
                    style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-primary)' }}
                  >
                    {d.total}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span style={{ color: 'var(--dice-hope)' }}>☀ {d.hopeRoll}</span>
                  <span>+</span>
                  <span style={{ color: 'var(--dice-fear)' }}>☽ {d.fearRoll}</span>
                  {d.modifier !== 0 && (
                    <span style={{ color: d.modifier >= 0 ? 'var(--text-emerald)' : 'var(--text-rose)' }}>
                      {d.modifier >= 0 ? '+' : ''}{d.modifier}
                    </span>
                  )}
                  <span style={{ color: 'var(--text-muted)' }}>= {d.total}</span>
                  <span className="ml-auto">{timeStr}</span>
                </div>
              </div>
            );
          } else {
            const d = item.data;
            return (
              <div
                key={idx}
                className="rounded-lg px-3 py-2.5"
                style={{ background: 'var(--bg-item)', border: '1px solid var(--border-card)' }}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-rose)' }}>
                      ⚔ {d.label}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {d.rolls.length}{d.die}
                    </span>
                  </div>
                  <span
                    className="text-2xl font-bold"
                    style={{ fontFamily: "'Cinzel', serif", color: 'var(--text-primary)' }}
                  >
                    {d.total}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span>[{d.rolls.join(', ')}]</span>
                  {d.modifier !== 0 && <span>+ {d.modifier}</span>}
                  <span className="ml-auto">{timeStr}</span>
                </div>
              </div>
            );
          }
        })}
      </div>
    </div>
  );
};
