import React, { useState } from 'react';
import { CryptoPair } from '@/data/cryptoPairs';
import { Info } from 'lucide-react';

type Side      = 'buy' | 'sell';
type OrderType = 'Limit' | 'Market' | 'Stop-Limit';

const SIZES = [25, 50, 75, 100] as const;
const FEE_RATE = 0.0004; // 0.04% maker fee
const MOCK_BALANCE = 10000;

const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

interface Props { pair: CryptoPair; }

export function DesktopOrderPanel({ pair }: Props) {
  const [side, setSide]           = useState<Side>('buy');
  const [orderType, setOrderType] = useState<OrderType>('Limit');
  const [price, setPrice]         = useState(pair.price.toFixed(2));
  const [amount, setAmount]       = useState('');
  const [stopPrice, setStopPrice] = useState('');
  const [tpPrice, setTpPrice]     = useState('');
  const [slPrice, setSlPrice]     = useState('');
  const [showAdvanced, setAdv]    = useState(false);
  const [placed, setPlaced]       = useState(false);

  const priceD   = pair.price < 1 ? 4 : 2;
  const numPrice = orderType === 'Market' ? pair.price : (parseFloat(price) || pair.price);
  const numAmt   = parseFloat(amount) || 0;
  const total    = numAmt * numPrice;
  const fee      = total * FEE_RATE;

  const handleSize = (pct: number) => {
    const qty = (MOCK_BALANCE * pct / 100) / numPrice;
    setAmount(qty.toFixed(4));
  };

  const handlePlace = () => {
    if (!numAmt) return;
    setPlaced(true);
    setTimeout(() => { setPlaced(false); setAmount(''); }, 1500);
  };

  return (
    <div className="flex flex-col h-full" data-testid="desktop-order-panel">

      {/* Buy / Sell tabs */}
      <div className="flex shrink-0 border-b border-border/40">
        {(['buy', 'sell'] as Side[]).map(s => (
          <button key={s} onClick={() => setSide(s)}
            className={`flex-1 py-2.5 text-[13px] font-bold uppercase tracking-wide relative transition-all ${
              side === s
                ? s === 'buy'
                  ? 'text-positive'
                  : 'text-destructive'
                : 'text-muted-foreground hover:text-foreground'
            }`}>
            {s}
            {side === s && (
              <span className={`absolute bottom-0 left-0 right-0 h-0.5 ${s === 'buy' ? 'bg-positive' : 'bg-destructive'}`} />
            )}
          </button>
        ))}
      </div>

      {/* Order type */}
      <div className="flex gap-1 px-3 pt-3 pb-2 shrink-0">
        {(['Limit', 'Market', 'Stop-Limit'] as OrderType[]).map(t => (
          <button key={t} onClick={() => setOrderType(t)}
            className={`flex-1 py-1.5 text-[11px] font-semibold rounded-lg border transition-all ${
              orderType === t
                ? 'border-primary/50 text-primary bg-primary/10'
                : 'border-border/40 text-muted-foreground hover:border-border hover:text-foreground'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2.5 min-h-0">

        {/* Balance */}
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-muted-foreground">Available</span>
          <span className="font-mono font-semibold text-foreground">
            {side === 'buy'
              ? `${fmt(MOCK_BALANCE)} USDT`
              : `0.0000 ${pair.base}`}
          </span>
        </div>

        {/* Stop price (Stop-Limit only) */}
        {orderType === 'Stop-Limit' && (
          <div className="space-y-1">
            <label className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
              Stop Price ({pair.quote})
            </label>
            <div className="flex items-center border border-border/50 rounded-lg bg-muted/20 overflow-hidden focus-within:border-primary transition-colors">
              <input type="number" value={stopPrice} onChange={e => setStopPrice(e.target.value)}
                placeholder="0.00"
                className="flex-1 bg-transparent px-3 py-2 text-[13px] font-mono text-foreground focus:outline-none" />
              <span className="px-2.5 text-[11px] text-muted-foreground font-mono border-l border-border/40 bg-muted/30 py-2">
                {pair.quote}
              </span>
            </div>
          </div>
        )}

        {/* Price (Limit / Stop-Limit) */}
        {orderType !== 'Market' && (
          <div className="space-y-1">
            <label className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
              {orderType === 'Stop-Limit' ? 'Limit Price' : 'Price'} ({pair.quote})
            </label>
            <div className="flex items-center border border-border/50 rounded-lg bg-muted/20 overflow-hidden focus-within:border-primary transition-colors">
              <input type="number" value={price} onChange={e => setPrice(e.target.value)}
                placeholder={pair.price.toFixed(priceD)}
                className="flex-1 bg-transparent px-3 py-2 text-[13px] font-mono text-foreground focus:outline-none" />
              <span className="px-2.5 text-[11px] text-muted-foreground font-mono border-l border-border/40 bg-muted/30 py-2">
                {pair.quote}
              </span>
            </div>
          </div>
        )}

        {orderType === 'Market' && (
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/20 border border-border/30">
            <span className="text-[11px] text-muted-foreground">Market Price</span>
            <span className="font-mono text-[13px] font-semibold text-foreground">
              {fmt(pair.price, priceD)}
            </span>
          </div>
        )}

        {/* Amount */}
        <div className="space-y-1">
          <label className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
            Amount ({pair.base})
          </label>
          <div className="flex items-center border border-border/50 rounded-lg bg-muted/20 overflow-hidden focus-within:border-primary transition-colors">
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              placeholder="0.0000"
              className="flex-1 bg-transparent px-3 py-2 text-[13px] font-mono text-foreground focus:outline-none placeholder:text-muted-foreground/40" />
            <span className="px-2.5 text-[11px] text-muted-foreground font-mono border-l border-border/40 bg-muted/30 py-2">
              {pair.base}
            </span>
          </div>
        </div>

        {/* Size shortcuts */}
        <div className="flex gap-1.5">
          {SIZES.map(pct => (
            <button key={pct} onClick={() => handleSize(pct)}
              className="flex-1 py-1.5 text-[11px] font-bold rounded-md bg-muted/30 hover:bg-muted/60 text-muted-foreground hover:text-foreground border border-border/30 hover:border-border/60 transition-all">
              {pct}%
            </button>
          ))}
        </div>

        {/* Total */}
        <div className="space-y-1">
          <label className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
            Total ({pair.quote})
          </label>
          <div className="flex items-center border border-border/50 rounded-lg bg-muted/10 overflow-hidden">
            <div className="flex-1 px-3 py-2 text-[13px] font-mono text-foreground tabular-nums">
              {numAmt > 0 ? fmt(total) : '—'}
            </div>
            <span className="px-2.5 text-[11px] text-muted-foreground font-mono border-l border-border/40 bg-muted/30 py-2">
              {pair.quote}
            </span>
          </div>
        </div>

        {/* Advanced: TP/SL */}
        <button onClick={() => setAdv(v => !v)}
          className="w-full flex items-center justify-between text-[11px] text-muted-foreground hover:text-foreground transition-colors py-1">
          <span className="font-semibold">Take Profit / Stop Loss</span>
          <span className={`transition-transform ${showAdvanced ? 'rotate-180' : ''}`}>▾</span>
        </button>

        {showAdvanced && (
          <div className="space-y-2.5 border-t border-border/30 pt-2.5">
            <div className="space-y-1">
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold text-positive">
                Take Profit ({pair.quote})
              </label>
              <div className="flex items-center border border-positive/30 rounded-lg bg-positive/5 overflow-hidden focus-within:border-positive/60 transition-colors">
                <input type="number" value={tpPrice} onChange={e => setTpPrice(e.target.value)}
                  placeholder="0.00"
                  className="flex-1 bg-transparent px-3 py-2 text-[13px] font-mono text-foreground focus:outline-none" />
                <span className="px-2.5 text-[11px] text-muted-foreground font-mono border-l border-positive/20 bg-positive/5 py-2">USDT</span>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold text-destructive">
                Stop Loss ({pair.quote})
              </label>
              <div className="flex items-center border border-destructive/30 rounded-lg bg-destructive/5 overflow-hidden focus-within:border-destructive/60 transition-colors">
                <input type="number" value={slPrice} onChange={e => setSlPrice(e.target.value)}
                  placeholder="0.00"
                  className="flex-1 bg-transparent px-3 py-2 text-[13px] font-mono text-foreground focus:outline-none" />
                <span className="px-2.5 text-[11px] text-muted-foreground font-mono border-l border-destructive/20 bg-destructive/5 py-2">USDT</span>
              </div>
            </div>
          </div>
        )}

        {/* Order summary */}
        <div className="rounded-lg bg-muted/20 border border-border/30 p-2.5 space-y-1.5 text-[11px] font-mono">
          <div className="flex justify-between text-muted-foreground">
            <span className="flex items-center gap-1">
              Maker Fee <Info className="w-2.5 h-2.5" />
            </span>
            <span>{numAmt > 0 ? `${fmt(fee, priceD)} ${pair.quote}` : '—'}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Cost</span>
            <span className="text-foreground font-semibold">
              {numAmt > 0 ? `${fmt(total + fee)} ${pair.quote}` : '—'}
            </span>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={handlePlace}
          disabled={!numAmt || placed}
          className={`w-full py-3.5 rounded-xl font-extrabold text-[13px] uppercase tracking-wider transition-all duration-200 disabled:opacity-40 ${
            placed
              ? 'bg-muted text-muted-foreground cursor-default'
              : side === 'buy'
                ? 'bg-positive text-positive-foreground hover:brightness-110 shadow-[0_0_24px_hsl(var(--positive)/0.3)] active:scale-[0.98]'
                : 'bg-destructive text-white hover:brightness-110 shadow-[0_0_24px_hsl(var(--destructive)/0.3)] active:scale-[0.98]'
          }`}>
          {placed
            ? '✓ Order Placed'
            : `${side === 'buy' ? 'Buy' : 'Sell'} ${pair.base}`}
        </button>
      </div>
    </div>
  );
}
