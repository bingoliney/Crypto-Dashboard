import React, { useMemo, useState } from 'react';
import { Candle, generateCandles } from '@/data/tradeData';
import { CryptoPair } from '@/data/cryptoPairs';

const TIMEFRAMES = ['5m', '15m', '1h', '4h', 'D'] as const;
type TF = typeof TIMEFRAMES[number];

/* ── layout constants ── */
const VB_W  = 380;
const VB_H  = 290;
const PAD_T = 10;
const PAD_R = 62;   // Y-axis labels
const PAD_B = 22;   // X-axis labels
const GAP   = 10;   // between chart and volume
const VOL_H = 48;
const CHART_W = VB_W - PAD_R;
const CHART_H = VB_H - PAD_T - PAD_B - GAP - VOL_H;

/* ── helpers ── */
const fmtPrice = (p: number) =>
  p >= 1000 ? p.toLocaleString('en-US', { maximumFractionDigits: 1 })
  : p >= 1   ? p.toFixed(2)
             : p.toFixed(4);

const fmtTime = (ts: number) => {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
};

interface Props {
  pair: CryptoPair;
}

export function CandlestickChart({ pair }: Props) {
  const [tf, setTf] = useState<TF>('1h');
  const [candles] = useState<Candle[]>(() => generateCandles(pair.price, 60));

  const visible = candles.slice(-40);
  const N = visible.length;

  const priceMin = useMemo(() => Math.min(...visible.map(c => c.low))  * 0.999, [visible]);
  const priceMax = useMemo(() => Math.max(...visible.map(c => c.high)) * 1.001, [visible]);
  const volMax   = useMemo(() => Math.max(...visible.map(c => c.volume)), [visible]);

  const pToY = (p: number) =>
    PAD_T + CHART_H - ((p - priceMin) / (priceMax - priceMin)) * CHART_H;

  const vToH = (v: number) => (v / volMax) * VOL_H;

  const candleW  = CHART_W / N;
  const bodyW    = Math.max(candleW - 2.5, 1.5);
  const volBarW  = Math.max(candleW - 2, 1);
  const volBaseY = PAD_T + CHART_H + GAP + VOL_H;

  /* ── Y-axis labels ── */
  const yTicks = 5;
  const yLabels = Array.from({ length: yTicks }, (_, i) => {
    const ratio = i / (yTicks - 1);
    const price = priceMin + ratio * (priceMax - priceMin);
    const y     = PAD_T + CHART_H - ratio * CHART_H;
    return { price, y };
  });

  /* ── X-axis labels (every ~8 candles) ── */
  const xLabels: { label: string; x: number }[] = [];
  for (let i = 0; i < N; i += 8) {
    xLabels.push({
      label: fmtTime(visible[i].time),
      x: (i + 0.5) * candleW,
    });
  }

  const currentY = pToY(pair.price);

  return (
    <div className="flex flex-col" data-testid="candlestick-chart">
      {/* Timeframe selector */}
      <div className="flex items-center gap-1 px-3 py-2 bg-muted/20 border-b border-border/40">
        {TIMEFRAMES.map(t => (
          <button
            key={t}
            onClick={() => setTf(t)}
            data-testid={`button-tf-${t}`}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold font-mono transition-all ${
              tf === t
                ? 'bg-primary text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* SVG chart */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="w-full"
          style={{ height: 260 }}
          preserveAspectRatio="none"
        >
          {/* Background grid */}
          {yLabels.map(({ y }, i) => (
            <line
              key={i}
              x1={0} y1={y} x2={CHART_W} y2={y}
              stroke="hsl(var(--border))"
              strokeWidth={0.4}
              strokeDasharray="3 4"
            />
          ))}

          {/* Current price dashed line */}
          <line
            x1={0} y1={currentY} x2={CHART_W} y2={currentY}
            stroke="hsl(var(--primary))"
            strokeWidth={0.6}
            strokeDasharray="4 3"
            opacity={0.8}
          />
          {/* Current price label */}
          <rect x={CHART_W + 2} y={currentY - 7} width={PAD_R - 4} height={14} rx={3}
            fill="hsl(var(--primary))" />
          <text x={CHART_W + PAD_R / 2} y={currentY + 4} textAnchor="middle"
            fill="hsl(var(--background))" fontSize={8} fontFamily="monospace" fontWeight="bold">
            {fmtPrice(pair.price)}
          </text>

          {/* Candles */}
          {visible.map((c, i) => {
            const cx    = (i + 0.5) * candleW;
            const isUp  = c.close >= c.open;
            const color = isUp ? '#22d3a5' : '#ef4444';
            const bodyTop = pToY(Math.max(c.open, c.close));
            const bodyBot = pToY(Math.min(c.open, c.close));
            const bodyH   = Math.max(bodyBot - bodyTop, 0.8);

            return (
              <g key={i}>
                {/* Wick */}
                <line
                  x1={cx} y1={pToY(c.high)}
                  x2={cx} y2={pToY(c.low)}
                  stroke={color} strokeWidth={0.8}
                />
                {/* Body */}
                <rect
                  x={cx - bodyW / 2} y={bodyTop}
                  width={bodyW} height={bodyH}
                  fill={color}
                  opacity={0.9}
                />
              </g>
            );
          })}

          {/* Volume bars */}
          {visible.map((c, i) => {
            const cx   = (i + 0.5) * candleW;
            const barH = vToH(c.volume);
            const isUp = c.close >= c.open;
            return (
              <rect
                key={i}
                x={cx - volBarW / 2}
                y={volBaseY - barH}
                width={volBarW}
                height={barH}
                fill={isUp ? '#22d3a5' : '#ef4444'}
                opacity={0.35}
              />
            );
          })}

          {/* Y-axis labels */}
          {yLabels.map(({ price, y }, i) => (
            <text key={i} x={CHART_W + 4} y={y + 4}
              fill="hsl(var(--muted-foreground))" fontSize={8}
              fontFamily="monospace">
              {fmtPrice(price)}
            </text>
          ))}

          {/* X-axis labels */}
          {xLabels.map(({ label, x }, i) => (
            <text key={i} x={x} y={VB_H - 4}
              fill="hsl(var(--muted-foreground))" fontSize={7.5}
              textAnchor="middle" fontFamily="monospace">
              {label}
            </text>
          ))}

          {/* Volume label */}
          <text x={4} y={PAD_T + CHART_H + GAP + 10}
            fill="hsl(var(--muted-foreground))" fontSize={8}
            fontFamily="monospace" opacity={0.7}>
            VOL
          </text>
        </svg>
      </div>
    </div>
  );
}
