import React, { useMemo, useState, useRef, useCallback } from 'react';
import { Candle, generateCandles } from '@/data/tradeData';
import { CryptoPair } from '@/data/cryptoPairs';

const TIMEFRAMES = ['1m', '5m', '15m', '1h', '4h', '1D', '1W'] as const;
type TF = typeof TIMEFRAMES[number];

const PAD_T = 12;
const PAD_R = 70;
const PAD_B = 24;
const GAP   = 8;
const VOL_RATIO = 0.18; // volume panel = 18% of chart height

const fmtPrice = (p: number) =>
  p >= 10000 ? p.toLocaleString('en-US', { maximumFractionDigits: 0 })
  : p >= 1000 ? p.toLocaleString('en-US', { maximumFractionDigits: 1 })
  : p >= 1    ? p.toFixed(2)
              : p.toFixed(4);

const fmtTime = (ts: number, tf: TF) => {
  const d = new Date(ts);
  if (tf === '1D' || tf === '1W') return `${d.getMonth()+1}/${d.getDate()}`;
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
};

interface Props { pair: CryptoPair; }

export function DesktopChart({ pair }: Props) {
  const [tf, setTf] = useState<TF>('1h');
  const [candles] = useState<Candle[]>(() => generateCandles(pair.price, 80));
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const visible = candles.slice(-60);
  const N = visible.length;

  const priceMin = useMemo(() => Math.min(...visible.map(c => c.low))  * 0.9985, [visible]);
  const priceMax = useMemo(() => Math.max(...visible.map(c => c.high)) * 1.0015, [visible]);
  const volMax   = useMemo(() => Math.max(...visible.map(c => c.volume)), [visible]);

  const hoveredCandle = hoveredIdx !== null ? visible[hoveredIdx] : null;

  /* We render into a fixed 1000×420 viewBox */
  const VB_W = 1000;
  const VB_H = 420;
  const CHART_W = VB_W - PAD_R;
  const TOTAL_H = VB_H - PAD_T - PAD_B;
  const VOL_H   = TOTAL_H * VOL_RATIO;
  const CHART_H = TOTAL_H - VOL_H - GAP;

  const pToY = (p: number) =>
    PAD_T + CHART_H - ((p - priceMin) / (priceMax - priceMin)) * CHART_H;

  const vToH = (v: number) => (v / volMax) * VOL_H;
  const volBaseY = PAD_T + CHART_H + GAP + VOL_H;

  const candleW = CHART_W / N;
  const bodyW   = Math.max(candleW - 2, 1.5);
  const volBarW = Math.max(candleW - 2, 1);

  /* Y-axis grid */
  const yTicks = 6;
  const yLabels = Array.from({ length: yTicks }, (_, i) => {
    const ratio = i / (yTicks - 1);
    const price = priceMin + ratio * (priceMax - priceMin);
    const y     = PAD_T + CHART_H - ratio * CHART_H;
    return { price, y };
  });

  /* X-axis labels */
  const xStep = Math.ceil(N / 8);
  const xLabels: { label: string; x: number }[] = [];
  for (let i = 0; i < N; i += xStep) {
    xLabels.push({ label: fmtTime(visible[i].time, tf), x: (i + 0.5) * candleW });
  }

  const currentY = pToY(pair.price);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * VB_W;
    const idx = Math.floor(svgX / candleW);
    setHoveredIdx(idx >= 0 && idx < N ? idx : null);
  }, [candleW, N, VB_W]);

  return (
    <div className="flex flex-col h-full bg-background" data-testid="desktop-chart">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-border/40 shrink-0">
        {TIMEFRAMES.map(t => (
          <button
            key={t}
            onClick={() => setTf(t)}
            className={`px-2.5 py-1 rounded text-[11px] font-bold font-mono transition-all ${
              tf === t
                ? 'bg-primary/20 text-primary border border-primary/40'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
            }`}
          >
            {t}
          </button>
        ))}
        <div className="w-px h-4 bg-border/50 mx-1" />
        <span className="text-[11px] text-muted-foreground font-mono ml-auto">
          Candle · {pair.symbol}
        </span>
      </div>

      {/* OHLCV tooltip */}
      <div className="flex items-center gap-4 px-3 py-1.5 border-b border-border/30 text-[11px] font-mono shrink-0 min-h-[28px]">
        {hoveredCandle ? (
          <>
            <span className="text-muted-foreground">O <span className={hoveredCandle.close >= hoveredCandle.open ? 'text-positive' : 'text-destructive'}>{fmtPrice(hoveredCandle.open)}</span></span>
            <span className="text-muted-foreground">H <span className={hoveredCandle.close >= hoveredCandle.open ? 'text-positive' : 'text-destructive'}>{fmtPrice(hoveredCandle.high)}</span></span>
            <span className="text-muted-foreground">L <span className={hoveredCandle.close >= hoveredCandle.open ? 'text-positive' : 'text-destructive'}>{fmtPrice(hoveredCandle.low)}</span></span>
            <span className="text-muted-foreground">C <span className={hoveredCandle.close >= hoveredCandle.open ? 'text-positive' : 'text-destructive'}>{fmtPrice(hoveredCandle.close)}</span></span>
            <span className="text-muted-foreground">V <span className="text-foreground">{(hoveredCandle.volume / 1e6).toFixed(2)}M</span></span>
          </>
        ) : (
          <span className="text-muted-foreground/50">Hover chart for OHLCV data</span>
        )}
      </div>

      {/* SVG chart */}
      <div className="flex-1 relative min-h-0">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="w-full h-full"
          preserveAspectRatio="none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Grid lines */}
          {yLabels.map(({ y }, i) => (
            <line key={i} x1={0} y1={y} x2={CHART_W} y2={y}
              stroke="hsl(var(--border))" strokeWidth={0.5} strokeDasharray="4 5" opacity={0.6} />
          ))}

          {/* Hovered crosshair */}
          {hoveredIdx !== null && (
            <>
              <line
                x1={(hoveredIdx + 0.5) * candleW} y1={PAD_T}
                x2={(hoveredIdx + 0.5) * candleW} y2={PAD_T + CHART_H}
                stroke="hsl(var(--muted-foreground))" strokeWidth={0.5} strokeDasharray="3 3" opacity={0.5}
              />
              {hoveredCandle && (
                <line
                  x1={0} y1={pToY(hoveredCandle.close)}
                  x2={CHART_W} y2={pToY(hoveredCandle.close)}
                  stroke="hsl(var(--muted-foreground))" strokeWidth={0.5} strokeDasharray="3 3" opacity={0.5}
                />
              )}
            </>
          )}

          {/* Current price line */}
          <line x1={0} y1={currentY} x2={CHART_W} y2={currentY}
            stroke="hsl(var(--primary))" strokeWidth={0.7} strokeDasharray="5 4" opacity={0.9} />
          <rect x={CHART_W + 2} y={currentY - 8} width={PAD_R - 4} height={16} rx={3}
            fill="hsl(var(--primary))" />
          <text x={CHART_W + PAD_R / 2} y={currentY + 4.5} textAnchor="middle"
            fill="hsl(var(--primary-foreground))" fontSize={9} fontFamily="monospace" fontWeight="bold">
            {fmtPrice(pair.price)}
          </text>

          {/* Candles */}
          {visible.map((c, i) => {
            const cx      = (i + 0.5) * candleW;
            const isUp    = c.close >= c.open;
            const upColor = '#22c55e';
            const dnColor = '#ef4444';
            const color   = isUp ? upColor : dnColor;
            const bodyTop = pToY(Math.max(c.open, c.close));
            const bodyBot = pToY(Math.min(c.open, c.close));
            const bodyH   = Math.max(bodyBot - bodyTop, 0.8);
            const isHovered = hoveredIdx === i;

            return (
              <g key={i} opacity={isHovered ? 1 : 0.9}>
                <line x1={cx} y1={pToY(c.high)} x2={cx} y2={pToY(c.low)}
                  stroke={color} strokeWidth={isHovered ? 1.2 : 0.9} />
                <rect x={cx - bodyW / 2} y={bodyTop} width={bodyW} height={bodyH}
                  fill={color} opacity={isHovered ? 1 : isUp ? 0.85 : 0.85} />
              </g>
            );
          })}

          {/* Volume bars */}
          {visible.map((c, i) => {
            const cx   = (i + 0.5) * candleW;
            const barH = vToH(c.volume);
            const isUp = c.close >= c.open;
            return (
              <rect key={i} x={cx - volBarW / 2} y={volBaseY - barH}
                width={volBarW} height={barH}
                fill={isUp ? '#22c55e' : '#ef4444'} opacity={0.3} />
            );
          })}

          {/* Y-axis labels */}
          {yLabels.map(({ price, y }, i) => (
            <text key={i} x={CHART_W + 5} y={y + 3.5}
              fill="hsl(var(--muted-foreground))" fontSize={9} fontFamily="monospace">
              {fmtPrice(price)}
            </text>
          ))}

          {/* X-axis labels */}
          {xLabels.map(({ label, x }, i) => (
            <text key={i} x={x} y={VB_H - 4}
              fill="hsl(var(--muted-foreground))" fontSize={9}
              textAnchor="middle" fontFamily="monospace">
              {label}
            </text>
          ))}

          {/* VOL label */}
          <text x={4} y={PAD_T + CHART_H + GAP + 11}
            fill="hsl(var(--muted-foreground))" fontSize={9} fontFamily="monospace" opacity={0.6}>
            VOL
          </text>
        </svg>
      </div>
    </div>
  );
}
