import React, { useMemo } from 'react';
import { CryptoPair } from '@/data/cryptoPairs';
import { generateRecentTrades } from '@/data/tradeData';

const fmtTime = (ts: number) => {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}:${d.getSeconds().toString().padStart(2,'0')}`;
};

interface Props {
  pair: CryptoPair;
}

export function RecentTrades({ pair }: Props) {
  const trades = useMemo(() => generateRecentTrades(pair.price, 35), [pair.id]);
  const priceDecimals = pair.price < 1 ? 4 : pair.price < 100 ? 3 : 2;

  return (
    <div className="flex flex-col h-full" data-testid="recent-trades">
      {/* Header */}
      <div className="grid grid-cols-4 px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border/40 bg-muted/20">
        <span>Time</span>
        <span>Side</span>
        <span className="text-right">Price</span>
        <span className="text-right">Size</span>
      </div>

      {/* Rows */}
      <div className="flex flex-col overflow-y-auto">
        {trades.map(t => (
          <div
            key={t.id}
            className="grid grid-cols-4 px-3 py-[6px] border-b border-border/20 hover:bg-muted/5 transition-colors"
            data-testid={`trade-row-${t.id}`}
          >
            <span className="font-mono text-[11px] text-muted-foreground">
              {fmtTime(t.time)}
            </span>
            <span className={`text-[11px] font-semibold uppercase ${
              t.side === 'buy' ? 'text-positive' : 'text-destructive'
            }`}>
              {t.side}
            </span>
            <span className={`font-mono text-[12px] text-right font-semibold ${
              t.side === 'buy' ? 'text-positive' : 'text-destructive'
            }`}>
              {t.price.toLocaleString('en-US', { minimumFractionDigits: priceDecimals, maximumFractionDigits: priceDecimals })}
            </span>
            <span className="font-mono text-[12px] text-right text-foreground">
              {t.size.toFixed(4)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
