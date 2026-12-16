import React from 'react';
import { splitIntoMorae } from '../utils/mora';

interface PitchContourProps {
  reading: string;
  pattern?: Array<'L' | 'H'>;
}

export const PitchContour: React.FC<PitchContourProps> = ({ reading, pattern }) => {
  if (!pattern || pattern.length === 0) return null;
  const morae = splitIntoMorae(reading.split('/')[0].trim());
  const count = Math.min(morae.length, pattern.length);
  if (count === 0) return null;

  const stepX = 30;
  const width = Math.max(count * stepX + 16, 72);
  const height = 42;
  const highY = 10;
  const lowY = 26;

  const points = Array.from({ length: count }, (_, idx) => {
    const x = 14 + idx * stepX;
    const y = pattern[idx] === 'H' ? highY : lowY;
    return { x, y, level: pattern[idx], kana: morae[idx]?.kana ?? '' };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="inline-flex flex-col items-center">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
        role="img"
        aria-label={`Kontur nada: ${pattern.slice(0, count).join('-')}`}
      >
        <line
          x1={6}
          y1={highY}
          x2={width - 6}
          y2={highY}
          stroke="#CBD5E1"
          strokeDasharray="2 3"
        />
        <line
          x1={6}
          y1={lowY}
          x2={width - 6}
          y2={lowY}
          stroke="#CBD5E1"
          strokeDasharray="2 3"
        />
        {count > 1 && (
          <polyline
            fill="none"
            stroke="#1D3B5E"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}
        {points.map((pt, idx) => {
          const isDrop =
            idx < points.length - 1 &&
            pt.level === 'H' &&
            points[idx + 1].level === 'L';
          return (
            <g key={`${pt.kana}-${idx}`}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isDrop ? 4 : 3.2}
                fill={
                  pt.level === 'H'
                    ? isDrop
                      ? '#E35B59'
                      : '#1D3B5E'
                    : '#FFFFFF'
                }
                stroke={isDrop ? '#E35B59' : '#1D3B5E'}
                strokeWidth={2}
              />
              <text
                x={pt.x}
                y={40}
                textAnchor="middle"
                className="font-jp fill-[#68778C] text-[10px]"
              >
                {pt.kana}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
