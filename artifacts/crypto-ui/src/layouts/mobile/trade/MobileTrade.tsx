import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, ArrowUp, ArrowDown } from 'lucide-react';
import { useLocation } from 'wouter';
import { CryptoPair } from '@/data/cryptoPairs';
import { CandlestickChart } from './CandlestickChart';
import { OrderBook } from './OrderBook';
import { RecentTrades } from './RecentTrades';
import { OrderPanel } from './OrderPanel';
import { PairSelectDrawer } from './PairSelectDrawer';

type MainTab    = 'Chart' | 'Order Book' | 'Trades';
type BottomTab  = 'Open Orders' | 'History';
type OrderSide  = 'buy' | 'sell';

const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const fmtCompact = (n: number) => {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9)  return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6)  return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toFixed(0)}`;
};

interface Props {
  pair: CryptoPair;
}

export function MobileTrade({ pair }: Props) {
  const [, setLocation]   = useLocation();
  const [mainTab, setMain]   = useState<MainTab>('Chart');
  const [btmTab, setBtm]     = useState<BottomTab>('Open Orders');
  const [panelOpen, setPanel]      = useState(false);
  const [panelSide, setPanelSide]  = useState<OrderSide>('buy');
  const [pairDrawer, setPairDrawer] = useState(false);

  const isPositive   = pair.change24h >= 0;
  const priceColor   = isPositive ? 'text-positive' : 'text-destructive';
  const priceD       = pair.price < 1 ? 4 : 2;
  const high24h      = pair.price * 1.032;
  const low24h       = pair.price * 0.968;

  const openOrder = (side: OrderSide) => {
    setPanelSide(side);
    setPanel(true);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background pb-32" data-testid="mobile-trade">

      {/* ── Pair Header ── */}
      <div className="sticky top-16 z-20 bg-background/96 backdrop-blur-md border-b border-border/50">
        {/* Row 1: back + pair name + price */}
        <div className="flex items-center gap-2 px-3 pt-3 pb-1">
          <button
            onClick={() => setLocation('/')}
            data-testid="button-back"
            className="p-1.5 -ml-1 rounded-lg hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-muted-foreground" />
          </button>

          <button
            onClick={() => setPairDrawer(true)}
            data-testid="button-pair-selector"
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-muted/50 transition-colors active:scale-95"
          >
            <span className="font-bold text-base font-mono">{pair.symbol}</span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </button>

          <div className="ml-auto text-right">
            <div className={`text-lg font-bold font-mono ${priceColor}`}>
              {fmt(pair.price, priceD)}
            </div>
            <div className={`text-[11px] font-mono flex items-center justify-end gap-0.5 ${priceColor}`}>
              {isPositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
              {Math.abs(pair.change24h).toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Row 2: 24h stats */}
        <div className="flex items-center gap-4 px-3 pb-2.5 overflow-x-auto scrollbar-none text-[10px] font-mono text-muted-foreground">
          <span>
            <span className="text-muted-foreground/60 mr-0.5">H</span>
            <span className="text-foreground">{fmt(high24h, priceD)}</span>
          </span>
          <span>
            <span className="text-muted-foreground/60 mr-0.5">L</span>
            <span className="text-foreground">{fmt(low24h, priceD)}</span>
          </span>
          <span>
            <span className="text-muted-foreground/60 mr-0.5">Vol</span>
            <span>{fmtCompact(pair.volume24h)}</span>
          </span>
          <span>
            <span className="text-muted-foreground/60 mr-0.5">Liq</span>
            <span>{fmtCompact(pair.marketCap)}</span>
          </span>
        </div>

        {/* Main tab bar */}
        <div className="flex border-t border-border/40">
          {(['Chart', 'Order Book', 'Trades'] as MainTab[]).map(tab => (
            <button
              key={tab}
              onClick={() => setMain(tab)}
              data-testid={`button-main-tab-${tab.toLowerCase().replace(' ', '-')}`}
              className={`flex-1 py-2.5 text-xs font-semibold relative transition-colors ${
                mainTab === tab ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/80'
              }`}
            >
              {tab}
              {mainTab === tab && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="flex-1">
        {mainTab === 'Chart' && (
          <>
            <CandlestickChart pair={pair} />

            {/* Bottom sub-tabs */}
            <div className="flex border-b border-border/40 bg-muted/10 mt-1">
              {(['Open Orders', 'History'] as BottomTab[]).map(t => (
                <button
                  key={t}
                  onClick={() => setBtm(t)}
                  data-testid={`button-btm-tab-${t.toLowerCase().replace(' ', '-')}`}
                  className={`flex-1 py-2 text-xs font-semibold relative transition-colors ${
                    btmTab === t ? 'text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {t}
                  {btmTab === t && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-primary" />
                  )}
                </button>
              ))}
            </div>

            {/* Sub-tab content */}
            <div className="min-h-[120px] flex items-center justify-center text-muted-foreground text-sm py-10">
              {btmTab === 'Open Orders' ? (
                <div className="flex flex-col items-center gap-2 opacity-50">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-lg">📋</span>
                  </div>
                  <p className="text-xs">No open orders</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 opacity-50">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-lg">📜</span>
                  </div>
                  <p className="text-xs">No order history</p>
                </div>
              )}
            </div>
          </>
        )}

        {mainTab === 'Order Book' && <OrderBook pair={pair} />}
        {mainTab === 'Trades'     && <RecentTrades pair={pair} />}
      </div>

      {/* ── Floating Buy / Sell pill ── */}
      <div className="fixed bottom-24 left-4 right-4 z-30">
        <div className="flex gap-3 bg-card/80 backdrop-blur-2xl border border-border/50 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.55)] p-2">
          <button
            onClick={() => openOrder('sell')}
            data-testid="button-sell"
            className="flex-1 py-3 rounded-xl font-bold text-sm uppercase tracking-wider bg-destructive text-white shadow-[0_4px_20px_hsl(var(--destructive)/0.45)] hover:brightness-110 active:scale-95 transition-all"
          >
            Sell
          </button>
          <button
            onClick={() => openOrder('buy')}
            data-testid="button-buy"
            className="flex-1 py-3 rounded-xl font-bold text-sm uppercase tracking-wider bg-positive text-positive-foreground shadow-[0_4px_20px_hsl(var(--positive)/0.45)] hover:brightness-110 active:scale-95 transition-all"
          >
            Buy
          </button>
        </div>
      </div>

      {/* ── Order Panel (slide-up drawer) ── */}
      <OrderPanel
        pair={pair}
        open={panelOpen}
        defaultSide={panelSide}
        onClose={() => setPanel(false)}
      />

      {/* ── Pair Select Drawer ── */}
      <PairSelectDrawer
        open={pairDrawer}
        currentPairId={pair.id}
        onClose={() => setPairDrawer(false)}
      />
    </div>
  );
}
