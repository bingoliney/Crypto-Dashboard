import React, { useState, useRef, useEffect } from 'react';
import { Drawer } from 'vaul';
import { Search, X, ArrowUp, ArrowDown, Star } from 'lucide-react';
import { useLocation } from 'wouter';
import {
  SiBitcoin, SiEthereum, SiSolana, SiBinance,
  SiRipple, SiCardano, SiPolkadot, SiDogecoin, SiLitecoin,
} from 'react-icons/si';
import { cryptoPairs, CryptoPair } from '@/data/cryptoPairs';

type Filter = 'All' | 'Favorites' | 'Gainers' | 'Losers';

const fmt = (n: number) =>
  n >= 10000 ? n.toLocaleString('en-US', { maximumFractionDigits: 0 })
  : n >= 1   ? n.toFixed(2)
             : n.toFixed(4);

const fmtVol = (n: number) => {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toFixed(0)}`;
};

const getCoinIcon = (symbol: string) => {
  const cls = 'w-6 h-6';
  if (symbol.includes('BTC'))  return <SiBitcoin  className={cls} style={{ color: '#F7931A' }} />;
  if (symbol.includes('ETH'))  return <SiEthereum  className={cls} style={{ color: '#627EEA' }} />;
  if (symbol.includes('SOL'))  return <SiSolana    className={cls} style={{ color: '#14F195' }} />;
  if (symbol.includes('BNB'))  return <SiBinance   className={cls} style={{ color: '#F3BA2F' }} />;
  if (symbol.includes('XRP'))  return <SiRipple    className={cls} style={{ color: '#23292F' }} />;
  if (symbol.includes('ADA'))  return <SiCardano   className={cls} style={{ color: '#5B8DFF' }} />;
  if (symbol.includes('DOT'))  return <SiPolkadot  className={cls} style={{ color: '#E6007A' }} />;
  if (symbol.includes('DOGE')) return <SiDogecoin  className={cls} style={{ color: '#C2A633' }} />;
  if (symbol.includes('LTC'))  return <SiLitecoin  className={cls} style={{ color: '#345D9D' }} />;
  const letter = symbol.replace('/USDT','').replace('/BTC','')[0];
  return (
    <div className={`${cls} rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-extrabold text-primary`}>
      {letter}
    </div>
  );
};

interface Props {
  open: boolean;
  currentPairId: string;
  onClose: () => void;
}

export function PairSelectDrawer({ open, currentPairId, onClose }: Props) {
  const [, setLocation]     = useLocation();
  const [query, setQuery]   = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [favs, setFavs]     = useState<Set<string>>(() => new Set(['btc-usdt', 'eth-usdt']));
  const inputRef = useRef<HTMLInputElement>(null);

  /* focus search when drawer opens */
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 120);
      setQuery('');
    }
  }, [open]);

  const toggleFav = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavs(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filtered: CryptoPair[] = cryptoPairs
    .filter(p => {
      const q = query.toLowerCase();
      return p.symbol.toLowerCase().includes(q) || p.name.toLowerCase().includes(q);
    })
    .filter(p => {
      if (filter === 'Favorites') return favs.has(p.id);
      if (filter === 'Gainers')   return p.change24h > 0;
      if (filter === 'Losers')    return p.change24h < 0;
      return true;
    })
    .sort((a, b) => {
      if (filter === 'Gainers') return b.change24h - a.change24h;
      if (filter === 'Losers')  return a.change24h - b.change24h;
      return 0;
    });

  const selectPair = (id: string) => {
    onClose();
    setLocation(`/trade/${id}`);
  };

  return (
    <Drawer.Root open={open} onOpenChange={v => { if (!v) onClose(); }} snapPoints={[0.92]}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />
        <Drawer.Content
          className="fixed bottom-0 left-0 right-0 z-50 flex flex-col bg-card rounded-t-3xl border-t border-border/60"
          style={{ height: '92dvh' }}
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-1 shrink-0">
            <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-4 pb-3 shrink-0">
            <span className="text-[15px] font-extrabold text-foreground tracking-tight">Select Market</span>
            <button onClick={onClose}
              className="w-7 h-7 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors">
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </div>

          {/* Search bar */}
          <div className="px-4 pb-3 shrink-0">
            <div className="flex items-center gap-2 bg-muted/40 border border-border/40 rounded-xl px-3 py-2.5 focus-within:border-primary/60 transition-colors">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search pairs…"
                className="flex-1 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none font-mono"
              />
              {query && (
                <button onClick={() => setQuery('')} className="shrink-0">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              )}
            </div>
          </div>

          {/* Filter pills */}
          <div className="flex gap-2 px-4 pb-3 shrink-0">
            {(['All', 'Favorites', 'Gainers', 'Losers'] as Filter[]).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all ${
                  filter === f
                    ? f === 'Gainers' ? 'bg-positive/20 text-positive border border-positive/40'
                    : f === 'Losers'  ? 'bg-destructive/20 text-destructive border border-destructive/40'
                    : 'bg-primary/20 text-primary border border-primary/40'
                    : 'bg-muted/40 text-muted-foreground hover:text-foreground border border-transparent'
                }`}>
                {f === 'Favorites' ? '★ ' : ''}{f}
              </button>
            ))}
          </div>

          {/* Column headers */}
          <div className="grid grid-cols-[28px_1fr_auto_auto] gap-x-3 px-4 pb-1.5 shrink-0 border-b border-border/30">
            <div />
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Pair</span>
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider text-right">Price</span>
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider text-right w-16">24h</span>
          </div>

          {/* Pair list */}
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 gap-2 text-muted-foreground">
                <Search className="w-8 h-8 opacity-20" />
                <p className="text-[12px]">No pairs found</p>
              </div>
            ) : (
              filtered.map(p => {
                const isActive   = p.id === currentPairId;
                const isUp       = p.change24h >= 0;
                const isFav      = favs.has(p.id);

                return (
                  <button
                    key={p.id}
                    onClick={() => selectPair(p.id)}
                    className={`w-full grid grid-cols-[28px_1fr_auto_auto] gap-x-3 items-center px-4 py-3 transition-colors active:scale-[0.98] ${
                      isActive
                        ? 'bg-primary/10 border-l-2 border-primary'
                        : 'hover:bg-muted/20 border-l-2 border-transparent'
                    }`}
                  >
                    {/* Star */}
                    <button
                      onClick={e => toggleFav(p.id, e)}
                      className="flex items-center justify-center">
                      <Star className={`w-3.5 h-3.5 transition-colors ${
                        isFav ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30 hover:text-muted-foreground'
                      }`} />
                    </button>

                    {/* Pair info */}
                    <div className="flex items-center gap-2.5 min-w-0 text-left">
                      <div className="w-8 h-8 rounded-full bg-muted/30 flex items-center justify-center shrink-0">
                        {getCoinIcon(p.symbol)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className={`font-bold text-[13px] font-mono ${isActive ? 'text-primary' : 'text-foreground'}`}>
                            {p.base}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-mono">/{p.quote}</span>
                          {isActive && (
                            <span className="text-[8px] bg-primary/20 text-primary px-1 py-0.5 rounded font-bold">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate">{p.name}</div>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <div className={`font-mono font-semibold text-[13px] tabular-nums ${isActive ? 'text-primary' : 'text-foreground'}`}>
                        ${fmt(p.price)}
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono">{fmtVol(p.volume24h)}</div>
                    </div>

                    {/* 24h change */}
                    <div className={`flex items-center justify-end gap-0.5 text-[12px] font-bold font-mono w-16 ${
                      isUp ? 'text-positive' : 'text-destructive'
                    }`}>
                      {isUp ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                      {Math.abs(p.change24h).toFixed(2)}%
                    </div>
                  </button>
                );
              })
            )}

            {/* Bottom safe area */}
            <div className="h-8" />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
