import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Star } from 'lucide-react';
import { cryptoPairs } from '@/data/cryptoPairs';
import { Sparkline } from '@/components/Sparkline';
import { SiBitcoin, SiEthereum, SiSolana, SiBinance, SiRipple, SiCardano, SiPolkadot, SiDogecoin, SiLitecoin } from 'react-icons/si';

const getCoinIcon = (symbol: string) => {
  const props = { className: "w-8 h-8" };
  if (symbol.includes('BTC')) return <SiBitcoin {...props} className="w-8 h-8 text-[#F7931A]" />;
  if (symbol.includes('ETH')) return <SiEthereum {...props} className="w-8 h-8 text-[#627EEA]" />;
  if (symbol.includes('SOL')) return <SiSolana {...props} className="w-8 h-8 text-[#14F195]" />;
  if (symbol.includes('BNB')) return <SiBinance {...props} className="w-8 h-8 text-[#F3BA2F]" />;
  if (symbol.includes('XRP')) return <SiRipple {...props} className="w-8 h-8 text-[#23292F] dark:text-white" />;
  if (symbol.includes('ADA')) return <SiCardano {...props} className="w-8 h-8 text-[#0033AD] dark:text-[#0033AD]" />;
  if (symbol.includes('DOT')) return <SiPolkadot {...props} className="w-8 h-8 text-[#E6007A]" />;
  if (symbol.includes('DOGE')) return <SiDogecoin {...props} className="w-8 h-8 text-[#C2A633]" />;
  if (symbol.includes('UNI')) return <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: '#FF007A', color: '#fff' }}>U</div>;
  if (symbol.includes('LTC')) return <SiLitecoin {...props} className="w-8 h-8 text-[#345D9D]" />;
  if (symbol.includes('AVAX')) return <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: '#E84142', color: '#fff' }}>A</div>;
  
  return (
    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
      {symbol.split('/')[0][0]}
    </div>
  );
};

const formatPrice = (price: number) => {
  if (price < 1) return `$${price.toFixed(4)}`;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
};

export function MobileMarket() {
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['btc-usdt', 'eth-usdt']));

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) newFavorites.delete(id);
    else newFavorites.add(id);
    setFavorites(newFavorites);
  };

  return (
    <div className="w-full pb-24">
      <div className="px-4 py-3 bg-muted/30 border-b border-border sticky top-[64px] z-20 backdrop-blur-md flex justify-between text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        <span>Name</span>
        <div className="flex gap-12">
          <span>Chart</span>
          <span>Price</span>
        </div>
      </div>
      
      <div className="flex flex-col">
        {cryptoPairs.map((pair) => {
          const isFavorite = favorites.has(pair.id);
          const isPositive = pair.change24h >= 0;
          const sparklineColor = isPositive ? 'hsl(var(--primary))' : 'hsl(var(--destructive))';

          return (
            <div key={pair.id} className="p-4 border-b border-border/50 hover:bg-muted/10 transition-colors flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={(e) => toggleFavorite(pair.id, e)}
                  className="mr-1 text-muted-foreground focus:outline-none"
                >
                  <Star className={`w-4 h-4 ${isFavorite ? 'fill-yellow-500 text-yellow-500' : 'opacity-30'}`} />
                </button>
                {getCoinIcon(pair.symbol)}
                <div>
                  <div className="font-bold text-foreground font-mono flex items-baseline gap-1">
                    {pair.base}<span className="text-[10px] text-muted-foreground font-sans">/ {pair.quote}</span>
                  </div>
                  <div className={`text-xs font-medium flex items-center mt-0.5 ${isPositive ? 'text-primary' : 'text-destructive'}`}>
                    {isPositive ? <ArrowUp className="w-3 h-3 mr-0.5" /> : <ArrowDown className="w-3 h-3 mr-0.5" />}
                    {Math.abs(pair.change24h).toFixed(2)}%
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden sm:block">
                   <Sparkline data={pair.sparkline} color={sparklineColor} width={80} height={30} />
                </div>
                
                <div className="text-right">
                  <div className="font-mono font-medium text-[15px]">{formatPrice(pair.price)}</div>
                  <div className="text-xs text-muted-foreground font-mono mt-0.5 sm:hidden">
                    vol {new Intl.NumberFormat('en-US', { notation: 'compact' }).format(pair.volume24h)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}