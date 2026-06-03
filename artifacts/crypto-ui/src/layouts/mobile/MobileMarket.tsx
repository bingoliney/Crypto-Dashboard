import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Star } from 'lucide-react';
import { cryptoPairs } from '@/data/cryptoPairs';
import { Sparkline } from '@/components/Sparkline';
import { SiBitcoin, SiEthereum, SiSolana, SiBinance, SiRipple, SiCardano, SiPolkadot, SiDogecoin, SiLitecoin } from 'react-icons/si';

const getCoinIcon = (symbol: string) => {
  if (symbol.includes('BTC')) return <SiBitcoin className="w-7 h-7 text-[#F7931A]" />;
  if (symbol.includes('ETH')) return <SiEthereum className="w-7 h-7 text-[#627EEA]" />;
  if (symbol.includes('SOL')) return <SiSolana className="w-7 h-7 text-[#14F195]" />;
  if (symbol.includes('BNB')) return <SiBinance className="w-7 h-7 text-[#F3BA2F]" />;
  if (symbol.includes('XRP')) return <SiRipple className="w-7 h-7 text-[#23292F] dark:text-white" />;
  if (symbol.includes('ADA')) return <SiCardano className="w-7 h-7 text-[#0033AD] dark:text-[#5B8DFF]" />;
  if (symbol.includes('DOT')) return <SiPolkadot className="w-7 h-7 text-[#E6007A]" />;
  if (symbol.includes('DOGE')) return <SiDogecoin className="w-7 h-7 text-[#C2A633]" />;
  if (symbol.includes('UNI')) return <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: '#FF007A', color: '#fff' }}>U</div>;
  if (symbol.includes('LTC')) return <SiLitecoin className="w-7 h-7 text-[#345D9D]" />;
  if (symbol.includes('AVAX')) return <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: '#E84142', color: '#fff' }}>A</div>;
  return (
    <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-[11px] font-bold text-primary">
      {symbol.split('/')[0][0]}
    </div>
  );
};

const formatPrice = (price: number) => {
  if (price < 1) return `$${price.toFixed(4)}`;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(price);
};

const formatVolume = (vol: number) => {
  if (vol >= 1e12) return `$${(vol / 1e12).toFixed(2)}T`;
  if (vol >= 1e9) return `$${(vol / 1e9).toFixed(2)}B`;
  if (vol >= 1e6) return `$${(vol / 1e6).toFixed(2)}M`;
  return `$${vol.toFixed(0)}`;
};

export function MobileMarket() {
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['btc-usdt', 'eth-usdt']));

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newFavs = new Set(favorites);
    if (newFavs.has(id)) newFavs.delete(id);
    else newFavs.add(id);
    setFavorites(newFavs);
  };

  return (
    <div className="w-full pb-24" data-testid="mobile-market">
      {/* Horizontally scrollable table container */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse" style={{ minWidth: 600 }}>
          {/* Sticky header */}
          <thead>
            <tr className="border-b border-border bg-background sticky top-[64px] z-20">
              {/* Sticky first column */}
              <th
                className="sticky left-0 z-30 bg-muted/60 backdrop-blur-md px-3 py-3 text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider"
                style={{ minWidth: 160 }}
              >
                Pair
              </th>
              <th className="px-4 py-3 text-right text-[11px] font-semibold text-muted-foreground uppercase tracking-wider" style={{ minWidth: 110 }}>
                Price
              </th>
              <th className="px-4 py-3 text-right text-[11px] font-semibold text-muted-foreground uppercase tracking-wider" style={{ minWidth: 90 }}>
                24h %
              </th>
              <th className="px-4 py-3 text-right text-[11px] font-semibold text-muted-foreground uppercase tracking-wider" style={{ minWidth: 100 }}>
                Volume
              </th>
              <th className="px-4 py-3 text-center text-[11px] font-semibold text-muted-foreground uppercase tracking-wider" style={{ minWidth: 110 }}>
                7d Trend
              </th>
            </tr>
          </thead>

          <tbody>
            {cryptoPairs.map((pair) => {
              const isFavorite = favorites.has(pair.id);
              const isPositive = pair.change24h >= 0;
              const sparklineColor = isPositive ? 'hsl(185 96% 60%)' : 'hsl(0 84% 60%)';

              return (
                <tr
                  key={pair.id}
                  className="border-b border-border/40 hover:bg-muted/10 transition-colors"
                  data-testid={`row-pair-${pair.id}`}
                >
                  {/* Sticky pair column */}
                  <td
                    className="sticky left-0 z-10 bg-background px-3 py-3"
                    style={{ minWidth: 160 }}
                  >
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => toggleFavorite(pair.id, e)}
                        data-testid={`button-favorite-${pair.id}`}
                        className="shrink-0 focus:outline-none"
                      >
                        <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground/40'}`} />
                      </button>
                      <div className="shrink-0">{getCoinIcon(pair.symbol)}</div>
                      <div className="min-w-0">
                        <div className="font-bold text-[13px] text-foreground font-mono leading-tight">
                          {pair.base}<span className="text-[10px] text-muted-foreground font-sans">/{pair.quote}</span>
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate">{pair.name}</div>
                      </div>
                    </div>
                  </td>

                  {/* Price */}
                  <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-foreground" data-testid={`text-price-${pair.id}`}>
                    {formatPrice(pair.price)}
                  </td>

                  {/* 24h Change */}
                  <td className="px-4 py-3 text-right" data-testid={`text-change-${pair.id}`}>
                    <span
                      className={`inline-flex items-center justify-end gap-0.5 px-2 py-0.5 rounded text-[12px] font-semibold font-mono ${
                        isPositive
                          ? 'bg-primary/10 text-primary'
                          : 'bg-destructive/10 text-destructive'
                      }`}
                    >
                      {isPositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                      {Math.abs(pair.change24h).toFixed(2)}%
                    </span>
                  </td>

                  {/* Volume */}
                  <td className="px-4 py-3 text-right font-mono text-[12px] text-muted-foreground" data-testid={`text-volume-${pair.id}`}>
                    {formatVolume(pair.volume24h)}
                  </td>

                  {/* Sparkline */}
                  <td className="px-4 py-3" data-testid={`chart-sparkline-${pair.id}`}>
                    <div className="flex justify-center">
                      <Sparkline data={pair.sparkline} color={sparklineColor} width={90} height={32} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
