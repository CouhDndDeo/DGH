
import { DieType } from '../types';

interface DiceIconProps {
  type: DieType;
  size?: number;
  className?: string;
  value?: number | null;
  glowing?: boolean;
  color?: 'hope' | 'fear' | 'neutral' | 'damage';
}

const colorMap = {
  hope: { fill: '#fbbf24', stroke: '#f59e0b', text: '#78350f', glow: '#fde68a' },
  fear: { fill: '#a855f7', stroke: '#9333ea', text: '#f5f3ff', glow: '#e9d5ff' },
  neutral: { fill: '#64748b', stroke: '#475569', text: '#f8fafc', glow: '#cbd5e1' },
  damage: { fill: '#ef4444', stroke: '#dc2626', text: '#fff7ed', glow: '#fecaca' },
};

export const DiceIcon: React.FC<DiceIconProps> = ({
  type,
  size = 80,
  className = '',
  value = null,
  glowing = false,
  color = 'neutral',
}) => {
  const c = colorMap[color];
  const fontSize = size * 0.28;
  const labelSize = size * 0.16;

  const renderShape = () => {
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.42;

    switch (type) {
      case 'd4': {
        const pts = [
          [cx, cy - r],
          [cx - r * 0.87, cy + r * 0.5],
          [cx + r * 0.87, cy + r * 0.5],
        ].map(p => p.join(',')).join(' ');
        return <polygon points={pts} fill={c.fill} stroke={c.stroke} strokeWidth={size * 0.04} />;
      }
      case 'd6': {
        const s = r * 1.4;
        return (
          <rect
            x={cx - s / 2} y={cy - s / 2}
            width={s} height={s}
            rx={size * 0.08}
            fill={c.fill} stroke={c.stroke} strokeWidth={size * 0.04}
          />
        );
      }
      case 'd8': {
        const pts = [
          [cx, cy - r],
          [cx + r, cy],
          [cx, cy + r],
          [cx - r, cy],
        ].map(p => p.join(',')).join(' ');
        return <polygon points={pts} fill={c.fill} stroke={c.stroke} strokeWidth={size * 0.04} />;
      }
      case 'd10': {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const angle = (i * 36 - 90) * (Math.PI / 180);
          const rad = i % 2 === 0 ? r : r * 0.5;
          pts.push(`${cx + rad * Math.cos(angle)},${cy + rad * Math.sin(angle)}`);
        }
        return <polygon points={pts.join(' ')} fill={c.fill} stroke={c.stroke} strokeWidth={size * 0.04} />;
      }
      case 'd12': {
        const pts = [];
        for (let i = 0; i < 5; i++) {
          const angle = (i * 72 - 90) * (Math.PI / 180);
          pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
        }
        return <polygon points={pts.join(' ')} fill={c.fill} stroke={c.stroke} strokeWidth={size * 0.04} />;
      }
      case 'd20': {
        const pts = [];
        for (let i = 0; i < 6; i++) {
          const angle = (i * 60 - 90) * (Math.PI / 180);
          pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
        }
        return <polygon points={pts.join(' ')} fill={c.fill} stroke={c.stroke} strokeWidth={size * 0.04} />;
      }
      default:
        return <circle cx={cx} cy={cy} r={r} fill={c.fill} stroke={c.stroke} strokeWidth={size * 0.04} />;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      style={glowing ? { filter: `drop-shadow(0 0 ${size * 0.15}px ${c.glow})` } : {}}
    >
      {renderShape()}
      {value !== null && (
        <text
          x={size / 2}
          y={type === 'd4' ? size * 0.68 : size / 2 + fontSize * 0.38}
          textAnchor="middle"
          fontSize={fontSize}
          fontWeight="700"
          fill={c.text}
          fontFamily="Cinzel, serif"
        >
          {value}
        </text>
      )}
      {value === null && (
        <text
          x={size / 2}
          y={type === 'd4' ? size * 0.72 : size / 2 + labelSize * 0.38}
          textAnchor="middle"
          fontSize={labelSize}
          fontWeight="600"
          fill={c.text}
          fontFamily="Cinzel, serif"
        >
          {type.toUpperCase()}
        </text>
      )}
    </svg>
  );
};
