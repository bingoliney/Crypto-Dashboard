import React, { useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import { ArrowUp, ArrowDown, Star, ArrowUpDown } from 'lucide-react';
import { cryptoPairs, CryptoPair } from '@/data/cryptoPairs';
import { Sparkline } from '@/components/Sparkline';
import { SiBitcoin, SiEthereum, SiSolana, SiBinance, SiRipple, SiCardano, SiPolkadot, SiDogecoin, SiLitecoin } from 'react-icons/si';

const getCoinIcon = (symbol: string) => {
  const props = { className: "w-6 h-6" };
  if (symbol.includes('BTC')) return <SiBitcoin {...props} className="w-6 h-6 text-[#F7931A]" />;
  if (symbol.includes('ETH')) return <SiEthereum {...props} className="w-6 h-6 text-[#627EEA]" />;
  if (symbol.includes('SOL')) return <SiSolana {...props} className="w-6 h-6 text-[#14F195]" />;
  if (symbol.includes('BNB')) return <SiBinance {...props} className="w-6 h-6 text-[#F3BA2F]" />;
  if (symbol.includes('XRP')) return <SiRipple {...props} className="w-6 h-6 text-[#23292F] dark:text-white" />;
  if (symbol.includes('ADA')) return <SiCardano {...props} className="w-6 h-6 text-[#0033AD] dark:text-[#0033AD]" />;
  if (symbol.includes('DOT')) return <SiPolkadot {...props} className="w-6 h-6 text-[#E6007A]" />;
  if (symbol.includes('DOGE')) return <SiDogecoin {...props} className="w-6 h-6 text-[#C2A633]" />;
  if (symbol.includes('UNI')) return <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ background: '#FF007A', color: '#fff' }}>U</div>;
  if (symbol.includes('LTC')) return <SiLitecoin {...props} className="w-6 h-6 text-[#345D9D]" />;
  if (symbol.includes('AVAX')) return <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ background: '#E84142', color: '#fff' }}>A</div>;
  
  // Generic fallback
  return (
    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
      {symbol.split('/')[0][0]}
    </div>
  );
};

const formatPrice = (price: number) => {
  if (price < 1) return `$${price.toFixed(4)}`;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
};

const formatNumber = (num: number) => {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
};

type SortField = 'symbol' | 'price' | 'change24h' | 'volume24h' | 'marketCap';
type SortDirection = 'asc' | 'desc';

export function DesktopMarket() {
  const [, setLocation] = useLocation();
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['btc-usdt', 'eth-usdt']));
  const [sortField, setSortField] = useState<SortField>('marketCap');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const toggleFavorite = (id: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) newFavorites.delete(id);
    else newFavorites.add(id);
    setFavorites(newFavorites);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedPairs = useMemo(() => {
    return [...cryptoPairs].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'symbol') {
        comparison = a.symbol.localeCompare(b.symbol);
      } else {
        comparison = a[sortField] - b[sortField];
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [sortField, sortDirection]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-50 transition-opacity" />;
    return sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-primary" /> : <ArrowDown className="w-3 h-3 text-primary" />;
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto p-6">
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-muted/50 text-muted-foreground font-medium sticky top-0 z-10 backdrop-blur-md">
            <tr>
              <th className="px-6 py-4 w-[50px]"></th>
              <th 
                className="px-6 py-4 cursor-pointer group select-none"
                onClick={() => handleSort('symbol')}
              >
                <div className="flex items-center gap-2">
                  Pair <SortIcon field="symbol" />
                </div>
              </th>
              <th 
                className="px-6 py-4 cursor-pointer group select-none text-right"
                onClick={() => handleSort('price')}
              >
                <div className="flex items-center justify-end gap-2">
                  Price <SortIcon field="price" />
                </div>
              </th>
              <th 
                className="px-6 py-4 cursor-pointer group select-none text-right"
                onClick={() => handleSort('change24h')}
              >
                <div className="flex items-center justify-end gap-2">
                  24h Change <SortIcon field="change24h" />
                </div>
              </th>
              <th 
                className="px-6 py-4 cursor-pointer group select-none text-right hidden lg:table-cell"
                onClick={() => handleSort('volume24h')}
              >
                <div className="flex items-center justify-end gap-2">
                  24h Volume <SortIcon field="volume24h" />
                </div>
              </th>
              <th 
                className="px-6 py-4 cursor-pointer group select-none text-right hidden xl:table-cell"
                onClick={() => handleSort('marketCap')}
              >
                <div className="flex items-center justify-end gap-2">
                  Market Cap <SortIcon field="marketCap" />
                </div>
              </th>
              <th className="px-6 py-4 text-right w-[150px]">7d Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedPairs.map((pair) => {
              const isFavorite = favorites.has(pair.id);
              const isPositive = pair.change24h >= 0;
              const sparklineColor = isPositive ? 'hsl(var(--positive))' : 'hsl(var(--destructive))';

              return (
                <tr
                  key={pair.id}
                  onClick={() => setLocation(`/trade/${pair.id}`)}
                  className="hover:bg-muted/30 transition-colors group cursor-pointer"
                >
                  <td className="px-6 py-4">
                    <button 
                      onClick={e => { e.stopPropagation(); toggleFavorite(pair.id); }}
                      className="text-muted-foreground hover:text-yellow-500 focus:outline-none transition-colors"
                    >
                      <Star className={`w-4 h-4 ${isFavorite ? 'fill-yellow-500 text-yellow-500' : 'group-hover:text-muted-foreground opacity-50 group-hover:opacity-100'}`} />
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {getCoinIcon(pair.symbol)}
                      <div>
                        <div className="font-bold text-foreground font-mono">{pair.base}<span className="text-muted-foreground font-normal">/{pair.quote}</span></div>
                        <div className="text-xs text-muted-foreground">{pair.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-medium">
                    {formatPrice(pair.price)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className={`inline-flex items-center gap-1 font-mono font-medium px-2 py-1 rounded-md ${isPositive ? 'text-positive bg-positive/10' : 'text-destructive bg-destructive/10'}`}>
                      {isPositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                      {Math.abs(pair.change24h).toFixed(2)}%
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-muted-foreground font-mono hidden lg:table-cell">
                    {formatNumber(pair.volume24h)}
                  </td>
                  <td className="px-6 py-4 text-right text-muted-foreground font-mono hidden xl:table-cell">
                    {formatNumber(pair.marketCap)}
                  </td>
                  <td className="px-6 py-4 pr-6">
                    <div className="flex justify-end">
                      <Sparkline data={pair.sparkline} color={sparklineColor} width={120} height={36} />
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