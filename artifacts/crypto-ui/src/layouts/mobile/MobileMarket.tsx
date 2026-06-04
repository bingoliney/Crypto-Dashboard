import React, { useState, useRef, useCallback } from 'react';
import { useLocation } from 'wouter';
import { ArrowUp, ArrowDown, Star, Search, X, TrendingUp, BarChart2, Zap, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cryptoPairs } from '@/data/cryptoPairs';
import { Sparkline } from '@/components/Sparkline';
import {
  SiBitcoin, SiEthereum, SiSolana, SiBinance,
  SiRipple, SiCardano, SiPolkadot, SiDogecoin, SiLitecoin,
} from 'react-icons/si';

type FilterId = 'all' | 'trending' | 'volume' | 'gainers' | 'losers';

const FILTERS: { id: FilterId; label: string; icon: React.ReactNode }[] = [
  { id: 'all',      label: 'All',      icon: <BarChart2 className="w-3 h-3" /> },
  { id: 'trending', label: 'Trending', icon: <TrendingUp className="w-3 h-3" /> },
  { id: 'volume',   label: 'Volume',   icon: <Zap className="w-3 h-3" /> },
  { id: 'gainers',  label: 'Gainers',  icon: <ArrowUpRight className="w-3 h-3" /> },
  { id: 'losers',   label: 'Losers',   icon: <ArrowDownRight className="w-3 h-3" /> },
];

const getCoinIcon = (symbol: string) => {
  if (symbol.includes('BTC'))  return <SiBitcoin  className="w-7 h-7 text-[#F7931A]" />;
  if (symbol.includes('ETH'))  return <SiEthereum  className="w-7 h-7 text-[#627EEA]" />;
  if (symbol.includes('SOL'))  return <SiSolana    className="w-7 h-7 text-[#14F195]" />;
  if (symbol.includes('BNB'))  return <SiBinance   className="w-7 h-7 text-[#F3BA2F]" />;
  if (symbol.includes('XRP'))  return <SiRipple    className="w-7 h-7 dark:text-white text-[#23292F]" />;
  if (symbol.includes('ADA'))  return <SiCardano   className="w-7 h-7 text-[#5B8DFF]" />;
  if (symbol.includes('DOT'))  return <SiPolkadot  className="w-7 h-7 text-[#E6007A]" />;
  if (symbol.includes('DOGE')) return <SiDogecoin  className="w-7 h-7 text-[#C2A633]" />;
  if (symbol.includes('LTC'))  return <SiLitecoin  className="w-7 h-7 text-[#345D9D]" />;
  if (symbol.includes('UNI'))  return <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: '#FF007A', color: '#fff' }}>U</div>;
  if (symbol.includes('AVAX')) return <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: '#E84142', color: '#fff' }}>A</div>;
  return (
    <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-[11px] font-bold text-primary">
      {symbol.split('/')[0][0]}
    </div>
  );
};

const formatPrice = (price: number) =>
  price < 1
    ? `$${price.toFixed(4)}`
    : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(price);

const formatVolume = (vol: number) => {
  if (vol >= 1e12) return `$${(vol / 1e12).toFixed(2)}T`;
  if (vol >= 1e9)  return `$${(vol / 1e9).toFixed(2)}B`;
  if (vol >= 1e6)  return `$${(vol / 1e6).toFixed(2)}M`;
  return `$${vol.toFixed(0)}`;
};

export function MobileMarket() {
  const [, setLocation] = useLocation();
  const [favorites, setFavorites]   = useState<Set<string>>(new Set(['btc-usdt', 'eth-usdt']));
  const [search, setSearch]         = useState('');
  const [activeFilter, setFilter]   = useState<FilterId>('all');

  /* keep the header-scroll and body-scroll in sync horizontally */
  const headRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const onBodyScroll = useCallback(() => {
    if (headRef.current && bodyRef.current) {
      headRef.current.scrollLeft = bodyRef.current.scrollLeft;
    }
  }, []);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  /* ── filtering ── */
  const filtered = cryptoPairs
    .filter(p => {
      const q = search.toLowerCase();
      return p.symbol.toLowerCase().includes(q) || p.name.toLowerCase().includes(q);
    })
    .filter(p => {
      if (activeFilter === 'gainers') return p.change24h > 0;
      if (activeFilter === 'losers')  return p.change24h < 0;
      return true;
    })
    .sort((a, b) => {
      if (activeFilter === 'volume')   return b.volume24h - a.volume24h;
      if (activeFilter === 'trending') return Math.abs(b.change24h) - Math.abs(a.change24h);
      return 0;
    });

  /* ── shared column widths ── */
  const COL = { pair: 164, price: 112, change: 88, volume: 96, chart: 108 };
  const totalW = COL.pair + COL.price + COL.change + COL.volume + COL.chart;

  return (
    <div className="w-full pb-24" data-testid="mobile-market">

      {/* ── Sticky controls: search + filters + column labels ── */}
      <div className="sticky top-16 z-20 bg-background/95 backdrop-blur-md border-b border-border/50">

        {/* Search bar */}
        <div className="px-3 pt-3 pb-2">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search pairs…"
              data-testid="input-search-pairs"
              className="w-full bg-muted/40 border border-border/50 rounded-xl pl-9 pr-9 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                data-testid="button-clear-search"
                className="absolute right-3 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 px-3 pb-2.5 overflow-x-auto scrollbar-none">
          {FILTERS.map(f => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                data-testid={`button-filter-${f.id}`}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-primary text-background shadow-[0_0_12px_hsl(var(--primary)/0.35)]'
                    : 'bg-muted/50 text-muted-foreground border border-border/50 hover:border-primary/40 hover:text-foreground'
                }`}
              >
                {f.icon}
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Column header row — synced with body scroll */}
        <div
          ref={headRef}
          className="overflow-x-hidden"
          style={{ minWidth: 0 }}
        >
          <div
            className="flex text-[10px] font-semibold text-muted-foreground uppercase tracking-wider bg-muted/30 border-t border-border/40"
            style={{ width: totalW }}
          >
            <div className="sticky left-0 bg-muted/30 flex items-center px-3 py-2" style={{ minWidth: COL.pair, width: COL.pair }}>Pair</div>
            <div className="flex items-center justify-end px-3 py-2" style={{ minWidth: COL.price, width: COL.price }}>Price</div>
            <div className="flex items-center justify-end px-3 py-2" style={{ minWidth: COL.change, width: COL.change }}>24h %</div>
            <div className="flex items-center justify-end px-3 py-2" style={{ minWidth: COL.volume, width: COL.volume }}>Volume</div>
            <div className="flex items-center justify-center px-3 py-2" style={{ minWidth: COL.chart, width: COL.chart }}>7d Trend</div>
          </div>
        </div>
      </div>

      {/* ── Scrollable data rows ── */}
      <div
        ref={bodyRef}
        onScroll={onBodyScroll}
        className="overflow-x-auto"
      >
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
            <Search className="w-8 h-8 opacity-30" />
            <p className="text-sm">No pairs match "{search}"</p>
          </div>
        ) : (
          <div style={{ width: totalW }}>
            {filtered.map(pair => {
              const isFavorite = favorites.has(pair.id);
              const isPositive = pair.change24h >= 0;
              const sparkColor = isPositive ? 'hsl(142 71% 45%)' : 'hsl(0 72% 51%)';

              return (
                <div
                  key={pair.id}
                  onClick={() => setLocation(`/trade/${pair.id}`)}
                  className="flex items-center border-b border-border/30 hover:bg-muted/10 active:bg-muted/20 transition-colors cursor-pointer"
                  data-testid={`row-pair-${pair.id}`}
                >
                  {/* Sticky pair cell */}
                  <div
                    className="sticky left-0 bg-background flex items-center gap-2 px-3 py-3"
                    style={{ minWidth: COL.pair, width: COL.pair }}
                  >
                    <button
                      onClick={e => { e.stopPropagation(); toggleFavorite(pair.id, e); }}
                      data-testid={`button-favorite-${pair.id}`}
                      className="shrink-0 focus:outline-none"
                    >
                      <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground/30'}`} />
                    </button>
                    <div className="shrink-0">{getCoinIcon(pair.symbol)}</div>
                    <div className="min-w-0">
                      <div className="font-bold text-[13px] font-mono leading-tight truncate">
                        {pair.base}<span className="text-[10px] text-muted-foreground font-sans">/{pair.quote}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground truncate">{pair.name}</div>
                    </div>
                  </div>

                  {/* Price */}
                  <div
                    className="flex items-center justify-end px-3 font-mono text-[13px] font-semibold text-foreground"
                    style={{ minWidth: COL.price, width: COL.price }}
                    data-testid={`text-price-${pair.id}`}
                  >
                    {formatPrice(pair.price)}
                  </div>

                  {/* 24h Change */}
                  <div
                    className="flex items-center justify-end px-3"
                    style={{ minWidth: COL.change, width: COL.change }}
                    data-testid={`text-change-${pair.id}`}
                  >
                    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-semibold font-mono ${
                      isPositive ? 'bg-positive/10 text-positive' : 'bg-destructive/10 text-destructive'
                    }`}>
                      {isPositive ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />}
                      {Math.abs(pair.change24h).toFixed(2)}%
                    </span>
                  </div>

                  {/* Volume */}
                  <div
                    className="flex items-center justify-end px-3 font-mono text-[12px] text-muted-foreground"
                    style={{ minWidth: COL.volume, width: COL.volume }}
                    data-testid={`text-volume-${pair.id}`}
                  >
                    {formatVolume(pair.volume24h)}
                  </div>

                  {/* Sparkline */}
                  <div
                    className="flex items-center justify-center px-3"
                    style={{ minWidth: COL.chart, width: COL.chart }}
                    data-testid={`chart-sparkline-${pair.id}`}
                  >
                    <Sparkline data={pair.sparkline} color={sparkColor} width={88} height={32} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
