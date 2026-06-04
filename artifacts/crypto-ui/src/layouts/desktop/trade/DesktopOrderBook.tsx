import React, { useMemo, useState } from 'react';
import { CryptoPair } from '@/data/cryptoPairs';
import { generateOrderBook } from '@/data/tradeData';

const PRECISIONS = [0.01, 0.1, 1, 10] as const;

const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

interface Props { pair: CryptoPair; }

export function DesktopOrderBook({ pair }: Props) {
  const [precision, setPrecision] = useState(1);
  const [view, setView] = useState<'both' | 'asks' | 'bids'>('both');

  const { asks, bids } = useMemo(() => generateOrderBook(pair.price, 16), [pair.id]);
  const spread    = asks[0].price - bids[0].price;
  const spreadPct = (spread / pair.price) * 100;

  const priceD = pair.price < 1 ? 4 : pair.price < 100 ? 3 : 2;

  const maxAskTotal = asks[asks.length - 1]?.total ?? 1;
  const maxBidTotal = bids[bids.length - 1]?.total ?? 1;
  const maxTotal    = Math.max(maxAskTotal, maxBidTotal);

  const visibleAsks = view === 'bids' ? [] : asks.slice(0, view === 'both' ? 10 : 16);
  const visibleBids = view === 'asks' ? [] : bids.slice(0, view === 'both' ? 10 : 16);

  return (
    <div className="flex flex-col h-full text-[12px]" data-testid="desktop-order-book">

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/40 shrink-0">
        <span className="font-semibold text-[11px] text-foreground uppercase tracking-wider">Order Book</span>

        {/* View toggles */}
        <div className="flex items-center gap-1">
          {/* Both */}
          <button onClick={() => setView('both')}
            className={`px-1.5 py-0.5 rounded transition-colors ${view === 'both' ? 'bg-muted' : 'hover:bg-muted/50'}`}
            title="Both">
            <svg width="14" height="14" viewBox="0 0 14 14">
              <rect x="1" y="2" width="12" height="2" rx="0.5" fill={view === 'both' ? '#ef4444' : 'hsl(var(--muted-foreground))'} opacity="0.9"/>
              <rect x="1" y="5.5" width="12" height="2" rx="0.5" fill={view === 'both' ? '#ef4444' : 'hsl(var(--muted-foreground))'} opacity="0.5"/>
              <rect x="1" y="9" width="12" height="2" rx="0.5" fill={view === 'both' ? '#22c55e' : 'hsl(var(--muted-foreground))'} opacity="0.9"/>
            </svg>
          </button>
          {/* Asks only */}
          <button onClick={() => setView('asks')}
            className={`px-1.5 py-0.5 rounded transition-colors ${view === 'asks' ? 'bg-muted' : 'hover:bg-muted/50'}`}
            title="Asks only">
            <svg width="14" height="14" viewBox="0 0 14 14">
              <rect x="1" y="2" width="12" height="2" rx="0.5" fill="#ef4444" opacity="0.9"/>
              <rect x="1" y="5.5" width="12" height="2" rx="0.5" fill="#ef4444" opacity="0.5"/>
              <rect x="1" y="9" width="12" height="2" rx="0.5" fill="#ef4444" opacity="0.2"/>
            </svg>
          </button>
          {/* Bids only */}
          <button onClick={() => setView('bids')}
            className={`px-1.5 py-0.5 rounded transition-colors ${view === 'bids' ? 'bg-muted' : 'hover:bg-muted/50'}`}
            title="Bids only">
            <svg width="14" height="14" viewBox="0 0 14 14">
              <rect x="1" y="2" width="12" height="2" rx="0.5" fill="#22c55e" opacity="0.2"/>
              <rect x="1" y="5.5" width="12" height="2" rx="0.5" fill="#22c55e" opacity="0.5"/>
              <rect x="1" y="9" width="12" height="2" rx="0.5" fill="#22c55e" opacity="0.9"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Precision selector */}
      <div className="flex items-center gap-1 px-3 py-1.5 border-b border-border/30 shrink-0">
        <span className="text-[10px] text-muted-foreground mr-1">Precision:</span>
        {PRECISIONS.map(p => (
          <button key={p} onClick={() => setPrecision(p)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-all ${
              precision === p
                ? 'bg-primary/20 text-primary border border-primary/40'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
            }`}>
            {p}
          </button>
        ))}
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-3 px-3 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border/30 bg-muted/10 shrink-0">
        <span>Price ({pair.quote})</span>
        <span className="text-right">Amount ({pair.base})</span>
        <span className="text-right">Total</span>
      </div>

      {/* Scrollable book */}
      <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">

        {/* Asks */}
        {view !== 'bids' && (
          <div className={`flex flex-col-reverse ${view === 'asks' ? 'flex-1' : ''}`}>
            {visibleAsks.map((ask, i) => {
              const depth = (ask.total / maxTotal) * 100;
              return (
                <div key={i}
                  className="relative grid grid-cols-3 px-3 py-[3.5px] hover:bg-destructive/5 transition-colors cursor-pointer group">
                  <div className="absolute right-0 top-0 bottom-0 bg-destructive/8 transition-all group-hover:bg-destructive/14"
                    style={{ width: `${depth}%` }} />
                  <span className="relative font-mono text-destructive font-medium tabular-nums">
                    {fmt(ask.price, priceD)}
                  </span>
                  <span className="relative font-mono text-foreground text-right tabular-nums">
                    {fmt(ask.size, 4)}
                  </span>
                  <span className="relative font-mono text-muted-foreground text-right tabular-nums">
                    {fmt(ask.total, 2)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Spread row */}
        {view === 'both' && (
          <div className="flex items-center justify-between px-3 py-2 bg-muted/20 border-y border-border/40 shrink-0">
            <div className="flex items-center gap-2">
              <span className={`font-mono font-bold text-[13px] ${pair.change24h >= 0 ? 'text-positive' : 'text-destructive'}`}>
                {fmt(pair.price, priceD)}
              </span>
              <span className="text-muted-foreground text-[10px]">≈ ${fmt(pair.price, 2)}</span>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">
              Spread&nbsp;{fmt(spread, priceD)}&nbsp;
              <span className="text-muted-foreground/60">({spreadPct.toFixed(3)}%)</span>
            </span>
          </div>
        )}

        {/* Bids */}
        {view !== 'asks' && (
          <div className={`flex flex-col ${view === 'bids' ? 'flex-1' : ''}`}>
            {visibleBids.map((bid, i) => {
              const depth = (bid.total / maxTotal) * 100;
              return (
                <div key={i}
                  className="relative grid grid-cols-3 px-3 py-[3.5px] hover:bg-positive/5 transition-colors cursor-pointer group">
                  <div className="absolute right-0 top-0 bottom-0 bg-positive/8 transition-all group-hover:bg-positive/14"
                    style={{ width: `${depth}%` }} />
                  <span className="relative font-mono text-positive font-medium tabular-nums">
                    {fmt(bid.price, priceD)}
                  </span>
                  <span className="relative font-mono text-foreground text-right tabular-nums">
                    {fmt(bid.size, 4)}
                  </span>
                  <span className="relative font-mono text-muted-foreground text-right tabular-nums">
                    {fmt(bid.total, 2)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
