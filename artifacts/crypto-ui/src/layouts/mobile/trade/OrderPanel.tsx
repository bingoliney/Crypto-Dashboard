import React, { useState } from 'react';
import { Drawer } from 'vaul';
import { X, ChevronDown } from 'lucide-react';
import { CryptoPair } from '@/data/cryptoPairs';

type Side      = 'buy' | 'sell';
type OrderType = 'Market' | 'Limit' | 'Stop';

const SIZES = [25, 50, 75, 100];
const FEE_RATE = 0.001;

interface Props {
  pair: CryptoPair;
  open: boolean;
  defaultSide: Side;
  onClose: () => void;
}

export function OrderPanel({ pair, open, defaultSide, onClose }: Props) {
  const [side, setSide]         = useState<Side>(defaultSide);
  const [orderType, setOType]   = useState<OrderType>('Market');
  const [price, setPrice]       = useState(pair.price.toFixed(2));
  const [amount, setAmount]     = useState('');
  const [placed, setPlaced]     = useState(false);

  const numAmount   = parseFloat(amount) || 0;
  const numPrice    = orderType === 'Market' ? pair.price : (parseFloat(price) || pair.price);
  const total       = numAmount * numPrice;
  const fee         = total * FEE_RATE;
  const priceDecimals = pair.price < 1 ? 4 : 2;

  const handlePlace = () => {
    if (!numAmount) return;
    setPlaced(true);
    setTimeout(() => {
      setPlaced(false);
      setAmount('');
      onClose();
    }, 1200);
  };

  const handleSizeShortcut = (pct: number) => {
    const balance = 10000; // mock balance
    const qty = (balance * pct / 100) / numPrice;
    setAmount(qty.toFixed(4));
  };

  return (
    <Drawer.Root open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Drawer.Content
          className="fixed bottom-0 left-0 right-0 z-50 outline-none"
          data-testid="order-panel"
        >
          <div className="bg-background border-t border-border rounded-t-2xl shadow-2xl">
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-border" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-4 pb-3">
              <div>
                <p className="text-xs text-muted-foreground font-mono">Place Order</p>
                <p className="text-sm font-bold font-mono">{pair.symbol}</p>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="px-4 pb-6 space-y-4">
              {/* Buy / Sell toggle */}
              <div className="flex rounded-xl overflow-hidden border border-border/60 p-0.5 bg-muted/30">
                {(['buy', 'sell'] as Side[]).map(s => (
                  <button
                    key={s}
                    onClick={() => setSide(s)}
                    data-testid={`button-side-${s}`}
                    className={`flex-1 py-2.5 text-sm font-bold uppercase rounded-lg transition-all duration-200 ${
                      side === s
                        ? s === 'buy'
                          ? 'bg-positive text-positive-foreground shadow-md'
                          : 'bg-destructive text-white shadow-md'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Order type */}
              <div className="flex gap-2">
                {(['Market', 'Limit', 'Stop'] as OrderType[]).map(t => (
                  <button
                    key={t}
                    onClick={() => setOType(t)}
                    data-testid={`button-otype-${t.toLowerCase()}`}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                      orderType === t
                        ? 'border-primary text-primary bg-primary/10'
                        : 'border-border/50 text-muted-foreground hover:border-border'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Price (Limit / Stop only) */}
              {orderType !== 'Market' && (
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wide">Price (USDT)</label>
                  <div className="flex items-center border border-border/60 rounded-xl bg-muted/20 overflow-hidden focus-within:border-primary transition-colors">
                    <input
                      type="number"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      data-testid="input-price"
                      className="flex-1 bg-transparent px-3 py-2.5 text-sm font-mono text-foreground focus:outline-none"
                    />
                    <span className="px-3 text-xs text-muted-foreground font-mono">USDT</span>
                  </div>
                </div>
              )}

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wide">Amount ({pair.base})</label>
                <div className="flex items-center border border-border/60 rounded-xl bg-muted/20 overflow-hidden focus-within:border-primary transition-colors">
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.0000"
                    data-testid="input-amount"
                    className="flex-1 bg-transparent px-3 py-2.5 text-sm font-mono text-foreground focus:outline-none placeholder:text-muted-foreground/50"
                  />
                  <span className="px-3 text-xs text-muted-foreground font-mono">{pair.base}</span>
                </div>
              </div>

              {/* Size shortcuts */}
              <div className="flex gap-2">
                {SIZES.map(pct => (
                  <button
                    key={pct}
                    onClick={() => handleSizeShortcut(pct)}
                    data-testid={`button-size-${pct}`}
                    className="flex-1 py-1.5 text-[11px] font-semibold rounded-lg bg-muted/40 hover:bg-muted/70 text-muted-foreground hover:text-foreground border border-border/40 transition-all"
                  >
                    {pct}%
                  </button>
                ))}
              </div>

              {/* Summary */}
              <div className="rounded-xl bg-muted/20 border border-border/30 p-3 space-y-1.5 font-mono text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Est. Fee</span>
                  <span>${fee.toFixed(priceDecimals)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Total</span>
                  <span className="text-foreground font-semibold">${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Place order button */}
              <button
                onClick={handlePlace}
                disabled={!numAmount || placed}
                data-testid="button-place-order"
                className={`w-full py-3.5 rounded-xl font-bold text-sm uppercase tracking-wide transition-all duration-200 ${
                  placed
                    ? 'bg-muted text-muted-foreground'
                    : side === 'buy'
                      ? 'bg-positive text-positive-foreground hover:brightness-110 shadow-[0_0_20px_hsl(var(--positive)/0.35)]'
                      : 'bg-destructive text-white hover:brightness-110 shadow-[0_0_20px_hsl(var(--destructive)/0.35)]'
                } disabled:opacity-50`}
              >
                {placed ? 'Order Placed!' : `Place ${side} Order`}
              </button>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
