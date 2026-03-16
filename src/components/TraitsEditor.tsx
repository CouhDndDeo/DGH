
import { Trait } from '../types';

interface Props {
  traits: Trait[];
  onChange: (traits: Trait[]) => void;
}

export const TraitsEditor: React.FC<Props> = ({ traits, onChange }) => {
  const updateMod = (idx: number, delta: number) => {
    const updated = traits.map((t, i) =>
      i === idx ? { ...t, modifier: Math.max(-5, Math.min(5, t.modifier + delta)) } : t
    );
    onChange(updated);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-slate-500 leading-relaxed font-crimson italic">
        Настройте модификаторы черт вашего персонажа. В Daggerheart черты определяют бонус к броску двух d12 при проверках.
      </p>
      <div className="grid grid-cols-1 gap-2">
        {traits.map((trait, i) => (
          <div
            key={trait.name}
            className="flex items-center gap-3 rounded-lg bg-slate-800/60 border border-slate-700 px-3 py-2"
          >
            <span className="flex-1 text-sm font-semibold text-slate-200">{trait.name}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateMod(i, -1)}
                className="w-7 h-7 rounded-md bg-slate-700 border border-slate-600 text-slate-300 font-bold hover:bg-slate-600 transition-colors text-sm"
              >−</button>
              <span className={`w-10 text-center font-bold text-base font-cinzel ${
                trait.modifier > 0 ? 'text-green-400' :
                trait.modifier < 0 ? 'text-red-400' :
                'text-slate-400'
              }`}>
                {trait.modifier > 0 ? '+' : ''}{trait.modifier}
              </span>
              <button
                onClick={() => updateMod(i, 1)}
                className="w-7 h-7 rounded-md bg-slate-700 border border-slate-600 text-slate-300 font-bold hover:bg-slate-600 transition-colors text-sm"
              >+</button>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => onChange(traits.map(t => ({ ...t, modifier: 0 })))}
        className="text-xs text-slate-500 hover:text-slate-400 underline text-center transition-colors"
      >
        Сбросить все
      </button>
    </div>
  );
};
