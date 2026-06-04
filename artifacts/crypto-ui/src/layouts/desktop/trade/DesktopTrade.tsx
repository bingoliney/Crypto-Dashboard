import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowUp, ArrowDown, Star, ChevronDown, ChevronRight } from 'lucide-react';
import { CryptoPair, cryptoPairs } from '@/data/cryptoPairs';
import { DesktopChart } from './DesktopChart';
import { DesktopOrderBook } from './DesktopOrderBook';
import { DesktopOrderPanel } from './DesktopOrderPanel';
import { DesktopBottomPanel } from './DesktopBottomPanel';

const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const fmtCompact = (n: number) => {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9)  return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6)  return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toFixed(0)}`;
};

interface Props { pair: CryptoPair; }

export function DesktopTrade({ pair }: Props) {
  const [, setLocation] = useLocation();
  const [starred, setStarred]       = useState(false);
  const [pairMenuOpen, setPairMenu]  = useState(false);
  const [searchPairs, setSearchPairs] = useState('');

  const isPositive  = pair.change24h >= 0;
  const priceColor  = isPositive ? 'text-positive' : 'text-destructive';
  const priceD      = pair.price < 1 ? 4 : 2;
  const high24h     = pair.price * 1.032;
  const low24h      = pair.price * 0.968;

  const filteredPairs = cryptoPairs.filter(p =>
    p.symbol.toLowerCase().includes(searchPairs.toLowerCase()) ||
    p.name.toLowerCase().includes(searchPairs.toLowerCase())
  );

  return (
    <div className="flex flex-col bg-background" style={{ height: 'calc(100vh - 64px)' }}>

      {/* ── Pair header bar ── */}
      <div className="flex items-center gap-6 px-4 py-0 border-b border-border/50 bg-card/30 shrink-0 h-12 relative">

        {/* Pair selector */}
        <div className="relative">
          <button
            onClick={() => setPairMenu(v => !v)}
            className="flex items-center gap-1.5 hover:bg-muted/40 rounded-lg px-2 py-1 transition-colors"
          >
            <span className="font-extrabold text-[15px] font-mono text-foreground tracking-tight">
              {pair.symbol}
            </span>
            <span className="text-[10px] text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded font-semibold">
              Perp
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </button>

          {/* Pair dropdown */}
          {pairMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-card border border-border/60 rounded-xl shadow-2xl z-50 overflow-hidden">
              <div className="p-2 border-b border-border/40">
                <input
                  type="text"
                  value={searchPairs}
                  onChange={e => setSearchPairs(e.target.value)}
                  placeholder="Search pairs…"
                  className="w-full bg-muted/40 rounded-lg px-3 py-1.5 text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                  autoFocus
                />
              </div>
              <div className="max-h-64 overflow-y-auto">
                {filteredPairs.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { setLocation(`/trade/${p.id}`); setPairMenu(false); setSearchPairs(''); }}
                    className={`w-full flex items-center justify-between px-3 py-2 hover:bg-muted/30 transition-colors text-left ${p.id === pair.id ? 'bg-primary/10' : ''}`}
                  >
                    <div>
                      <span className="font-bold text-[12px] font-mono text-foreground">{p.symbol}</span>
                      <span className="text-[10px] text-muted-foreground ml-2">{p.name}</span>
                    </div>
                    <span className={`text-[11px] font-mono font-semibold ${p.change24h >= 0 ? 'text-positive' : 'text-destructive'}`}>
                      {p.change24h >= 0 ? '+' : ''}{p.change24h.toFixed(2)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {pairMenuOpen && (
          <div className="fixed inset-0 z-40" onClick={() => { setPairMenu(false); setSearchPairs(''); }} />
        )}

        {/* Star */}
        <button onClick={() => setStarred(v => !v)} className="shrink-0 transition-colors hover:text-yellow-400">
          <Star className={`w-4 h-4 ${starred ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/40'}`} />
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-border/40 shrink-0" />

        {/* Price */}
        <div className="flex items-baseline gap-2 shrink-0">
          <span className={`text-[18px] font-extrabold font-mono tabular-nums ${priceColor}`}>
            {fmt(pair.price, priceD)}
          </span>
          <span className={`flex items-center gap-0.5 text-[12px] font-semibold font-mono ${priceColor}`}>
            {isPositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            {Math.abs(pair.change24h).toFixed(2)}%
          </span>
        </div>

        {/* Stats strip */}
        <div className="flex items-center gap-5 text-[11px] font-mono overflow-x-auto scrollbar-none">
          <div className="shrink-0">
            <span className="text-muted-foreground/60 mr-1">24h High</span>
            <span className="text-foreground font-semibold">{fmt(high24h, priceD)}</span>
          </div>
          <div className="shrink-0">
            <span className="text-muted-foreground/60 mr-1">24h Low</span>
            <span className="text-foreground font-semibold">{fmt(low24h, priceD)}</span>
          </div>
          <div className="shrink-0">
            <span className="text-muted-foreground/60 mr-1">24h Vol</span>
            <span className="text-foreground font-semibold">{fmtCompact(pair.volume24h)}</span>
          </div>
          <div className="shrink-0">
            <span className="text-muted-foreground/60 mr-1">Mkt Cap</span>
            <span className="text-foreground font-semibold">{fmtCompact(pair.marketCap)}</span>
          </div>
          <div className="shrink-0">
            <span className="text-muted-foreground/60 mr-1">Open Interest</span>
            <span className="text-foreground font-semibold">{fmtCompact(pair.marketCap * 0.12)}</span>
          </div>
          <div className="shrink-0">
            <span className="text-muted-foreground/60 mr-1">Funding</span>
            <span className="text-positive font-semibold">+0.0100%</span>
          </div>
        </div>

        {/* Back to markets */}
        <button
          onClick={() => setLocation('/markets')}
          className="ml-auto shrink-0 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          Markets <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* ── Main 3-column grid ── */}
      <div
        className="grid shrink-0 border-b border-border/50"
        style={{
          gridTemplateColumns: '1fr 220px 260px',
          height: 'calc(100vh - 64px - 48px - 180px)',
          minHeight: 340,
        }}
      >
        {/* Chart */}
        <div className="border-r border-border/40 overflow-hidden">
          <DesktopChart pair={pair} />
        </div>

        {/* Order Book */}
        <div className="border-r border-border/40 overflow-hidden">
          <DesktopOrderBook pair={pair} />
        </div>

        {/* Order Panel */}
        <div className="overflow-hidden">
          <DesktopOrderPanel pair={pair} />
        </div>
      </div>

      {/* ── Bottom panel ── */}
      <div className="flex-1 min-h-0 overflow-hidden" style={{ height: 180 }}>
        <DesktopBottomPanel pair={pair} />
      </div>
    </div>
  );
}
