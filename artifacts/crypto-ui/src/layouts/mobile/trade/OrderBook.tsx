import React, { useMemo } from 'react';
import { CryptoPair } from '@/data/cryptoPairs';
import { generateOrderBook } from '@/data/tradeData';

const fmt = (n: number, decimals = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

interface Props {
  pair: CryptoPair;
}

export function OrderBook({ pair }: Props) {
  const { asks, bids } = useMemo(() => generateOrderBook(pair.price, 14), [pair.id]);
  const spread = asks[0].price - bids[0].price;
  const spreadPct = (spread / pair.price) * 100;

  const maxTotal = Math.max(
    asks[asks.length - 1]?.total ?? 0,
    bids[bids.length - 1]?.total ?? 0,
  );

  const priceDecimals = pair.price < 1 ? 4 : pair.price < 100 ? 3 : 2;

  return (
    <div className="flex flex-col h-full" data-testid="order-book">
      {/* Header */}
      <div className="grid grid-cols-3 px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border/40 bg-muted/20">
        <span>Price (USDT)</span>
        <span className="text-center">Size ({pair.base})</span>
        <span className="text-right">Total ({pair.base})</span>
      </div>

      {/* Asks (reversed — lowest ask at bottom) */}
      <div className="flex flex-col-reverse">
        {asks.map((ask, i) => {
          const depth = (ask.total / maxTotal) * 100;
          return (
            <div key={i} className="relative grid grid-cols-3 px-3 py-[5px] hover:bg-destructive/5 transition-colors" data-testid={`ask-row-${i}`}>
              {/* Depth bar */}
              <div
                className="absolute right-0 top-0 bottom-0 bg-destructive/10"
                style={{ width: `${depth}%` }}
              />
              <span className="relative font-mono text-[12px] text-destructive font-semibold">
                {fmt(ask.price, priceDecimals)}
              </span>
              <span className="relative font-mono text-[12px] text-foreground text-center">
                {fmt(ask.size, 4)}
              </span>
              <span className="relative font-mono text-[12px] text-muted-foreground text-right">
                {fmt(ask.total, 4)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Spread */}
      <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-y border-border/40">
        <span className="font-mono text-[12px] font-bold text-foreground">
          {fmt(pair.price, priceDecimals)}
        </span>
        <span className="text-[10px] text-muted-foreground font-mono">
          Spread: {fmt(spread, priceDecimals)} ({spreadPct.toFixed(3)}%)
        </span>
      </div>

      {/* Bids */}
      <div className="flex flex-col">
        {bids.map((bid, i) => {
          const depth = (bid.total / maxTotal) * 100;
          return (
            <div key={i} className="relative grid grid-cols-3 px-3 py-[5px] hover:bg-primary/5 transition-colors" data-testid={`bid-row-${i}`}>
              <div
                className="absolute right-0 top-0 bottom-0 bg-primary/10"
                style={{ width: `${depth}%` }}
              />
              <span className="relative font-mono text-[12px] text-primary font-semibold">
                {fmt(bid.price, priceDecimals)}
              </span>
              <span className="relative font-mono text-[12px] text-foreground text-center">
                {fmt(bid.size, 4)}
              </span>
              <span className="relative font-mono text-[12px] text-muted-foreground text-right">
                {fmt(bid.total, 4)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
