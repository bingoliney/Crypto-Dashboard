import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { CryptoPair } from '@/data/cryptoPairs';
import { generateRecentTrades } from '@/data/tradeData';

type BottomTab = 'Recent Trades' | 'Open Orders' | 'Order History' | 'Trade History';

const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const fmtTime = (ts: number) => {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}:${d.getSeconds().toString().padStart(2,'0')}`;
};

/* ── Mock open orders ── */
const MOCK_OPEN_ORDERS = [
  { id: '#482910', pair: 'BTC/USDT', type: 'Limit',  side: 'buy',  price: 62800.00, amount: 0.05,   filled: 0,    status: 'Open'   },
  { id: '#482815', pair: 'ETH/USDT', type: 'Limit',  side: 'sell', price: 3620.00,  amount: 1.2,    filled: 0.4,  status: 'Partial'},
  { id: '#481003', pair: 'SOL/USDT', type: 'Limit',  side: 'buy',  price: 138.50,   amount: 10,     filled: 0,    status: 'Open'   },
];

/* ── Mock order history ── */
const MOCK_ORDER_HISTORY = [
  { id: '#480999', pair: 'BTC/USDT', type: 'Market', side: 'buy',  price: 63100.00, amount: 0.02,  filled: 0.02, status: 'Filled',    time: Date.now() - 3600000 },
  { id: '#480100', pair: 'ETH/USDT', type: 'Limit',  side: 'sell', price: 3540.00,  amount: 0.8,   filled: 0.8,  status: 'Filled',    time: Date.now() - 7200000 },
  { id: '#479880', pair: 'SOL/USDT', type: 'Limit',  side: 'buy',  price: 142.00,   amount: 5,     filled: 0,    status: 'Cancelled', time: Date.now() - 86400000 },
  { id: '#479100', pair: 'BTC/USDT', type: 'Market', side: 'sell', price: 64500.00, amount: 0.01,  filled: 0.01, status: 'Filled',    time: Date.now() - 172800000 },
];

/* ── Mock trade history ── */
const MOCK_TRADES = [
  { id: '#T4892', pair: 'BTC/USDT', side: 'buy',  price: 63100.00, amount: 0.02, fee: 0.50,  pnl: +128.40, time: Date.now() - 3600000  },
  { id: '#T4891', pair: 'ETH/USDT', side: 'sell', price: 3540.00,  amount: 0.8,  fee: 1.13,  pnl: +64.00,  time: Date.now() - 7200000  },
  { id: '#T4880', pair: 'BTC/USDT', side: 'sell', price: 64500.00, amount: 0.01, fee: 0.26,  pnl: +24.50,  time: Date.now() - 172800000 },
  { id: '#T4820', pair: 'SOL/USDT', side: 'buy',  price: 138.00,   amount: 8,    fee: 0.44,  pnl: -12.80,  time: Date.now() - 259200000 },
];

interface Props { pair: CryptoPair; }

export function DesktopBottomPanel({ pair }: Props) {
  const [tab, setTab] = useState<BottomTab>('Recent Trades');
  const trades = useMemo(() => generateRecentTrades(pair.price, 40), [pair.id]);
  const priceD = pair.price < 1 ? 4 : 2;

  return (
    <div className="flex flex-col h-full" data-testid="desktop-bottom-panel">

      {/* Tab bar */}
      <div className="flex items-center border-b border-border/40 shrink-0 bg-background">
        {(['Recent Trades', 'Open Orders', 'Order History', 'Trade History'] as BottomTab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-[12px] font-semibold relative whitespace-nowrap transition-colors ${
              tab === t ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/80'
            }`}>
            {t}
            {t === 'Open Orders' && MOCK_OPEN_ORDERS.length > 0 && (
              <span className="ml-1.5 bg-primary/20 text-primary text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                {MOCK_OPEN_ORDERS.length}
              </span>
            )}
            {tab === t && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto min-h-0">

        {/* ── Recent Trades ── */}
        {tab === 'Recent Trades' && (
          <table className="w-full text-[11px] font-mono">
            <thead className="sticky top-0 bg-background border-b border-border/30">
              <tr className="text-muted-foreground text-[10px] uppercase tracking-wider">
                <th className="px-3 py-2 text-left font-semibold">Price ({pair.quote})</th>
                <th className="px-3 py-2 text-right font-semibold">Amount ({pair.base})</th>
                <th className="px-3 py-2 text-right font-semibold">Time</th>
              </tr>
            </thead>
            <tbody>
              {trades.map(t => (
                <tr key={t.id} className="border-b border-border/10 hover:bg-muted/10 transition-colors">
                  <td className={`px-3 py-[4px] font-semibold tabular-nums ${t.side === 'buy' ? 'text-positive' : 'text-destructive'}`}>
                    {fmt(t.price, priceD)}
                  </td>
                  <td className="px-3 py-[4px] text-right text-foreground tabular-nums">{fmt(t.size, 4)}</td>
                  <td className="px-3 py-[4px] text-right text-muted-foreground">{fmtTime(t.time)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* ── Open Orders ── */}
        {tab === 'Open Orders' && (
          MOCK_OPEN_ORDERS.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground">
              <span className="text-2xl opacity-30">📋</span>
              <span className="text-[12px]">No open orders</span>
            </div>
          ) : (
            <table className="w-full text-[11px] font-mono">
              <thead className="sticky top-0 bg-background border-b border-border/30">
                <tr className="text-muted-foreground text-[10px] uppercase tracking-wider">
                  {['Order ID', 'Pair', 'Type', 'Side', 'Price', 'Amount', 'Filled', 'Status', ''].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-semibold first:pl-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_OPEN_ORDERS.map(o => (
                  <tr key={o.id} className="border-b border-border/10 hover:bg-muted/10 transition-colors">
                    <td className="px-3 py-[5px] text-muted-foreground">{o.id}</td>
                    <td className="px-3 py-[5px] font-semibold text-foreground">{o.pair}</td>
                    <td className="px-3 py-[5px] text-muted-foreground">{o.type}</td>
                    <td className={`px-3 py-[5px] font-semibold uppercase ${o.side === 'buy' ? 'text-positive' : 'text-destructive'}`}>
                      {o.side}
                    </td>
                    <td className="px-3 py-[5px] tabular-nums text-foreground">{fmt(o.price, 2)}</td>
                    <td className="px-3 py-[5px] tabular-nums text-foreground">{o.amount}</td>
                    <td className="px-3 py-[5px] tabular-nums text-muted-foreground">
                      {o.filled}/{o.amount}
                      <span className={`ml-1.5 text-[9px] px-1 py-0.5 rounded-sm ${
                        o.status === 'Partial' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                      }`}>{o.status}</span>
                    </td>
                    <td className="px-3 py-[5px]">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-sm font-semibold ${
                        o.status === 'Partial' ? 'bg-primary/20 text-primary' : 'bg-muted/50 text-muted-foreground'
                      }`}>{o.status}</span>
                    </td>
                    <td className="px-3 py-[5px]">
                      <button className="text-muted-foreground hover:text-destructive transition-colors p-0.5 rounded hover:bg-destructive/10">
                        <X className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {/* ── Order History ── */}
        {tab === 'Order History' && (
          <table className="w-full text-[11px] font-mono">
            <thead className="sticky top-0 bg-background border-b border-border/30">
              <tr className="text-muted-foreground text-[10px] uppercase tracking-wider">
                {['Time', 'Order ID', 'Pair', 'Type', 'Side', 'Price', 'Amount', 'Filled', 'Status'].map(h => (
                  <th key={h} className="px-3 py-2 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_ORDER_HISTORY.map(o => (
                <tr key={o.id} className="border-b border-border/10 hover:bg-muted/10 transition-colors">
                  <td className="px-3 py-[5px] text-muted-foreground">{fmtTime(o.time)}</td>
                  <td className="px-3 py-[5px] text-muted-foreground">{o.id}</td>
                  <td className="px-3 py-[5px] font-semibold text-foreground">{o.pair}</td>
                  <td className="px-3 py-[5px] text-muted-foreground">{o.type}</td>
                  <td className={`px-3 py-[5px] font-semibold uppercase ${o.side === 'buy' ? 'text-positive' : 'text-destructive'}`}>{o.side}</td>
                  <td className="px-3 py-[5px] tabular-nums text-foreground">{fmt(o.price, 2)}</td>
                  <td className="px-3 py-[5px] tabular-nums text-foreground">{o.amount}</td>
                  <td className="px-3 py-[5px] tabular-nums text-muted-foreground">{o.filled}/{o.amount}</td>
                  <td className="px-3 py-[5px]">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-sm font-semibold ${
                      o.status === 'Filled'    ? 'bg-positive/20 text-positive'    :
                      o.status === 'Cancelled' ? 'bg-muted/50 text-muted-foreground' :
                      'bg-primary/20 text-primary'
                    }`}>{o.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* ── Trade History ── */}
        {tab === 'Trade History' && (
          <table className="w-full text-[11px] font-mono">
            <thead className="sticky top-0 bg-background border-b border-border/30">
              <tr className="text-muted-foreground text-[10px] uppercase tracking-wider">
                {['Time', 'Trade ID', 'Pair', 'Side', 'Price', 'Amount', 'Fee', 'Realized PnL'].map(h => (
                  <th key={h} className="px-3 py-2 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_TRADES.map(t => (
                <tr key={t.id} className="border-b border-border/10 hover:bg-muted/10 transition-colors">
                  <td className="px-3 py-[5px] text-muted-foreground">{fmtTime(t.time)}</td>
                  <td className="px-3 py-[5px] text-muted-foreground">{t.id}</td>
                  <td className="px-3 py-[5px] font-semibold text-foreground">{t.pair}</td>
                  <td className={`px-3 py-[5px] font-semibold uppercase ${t.side === 'buy' ? 'text-positive' : 'text-destructive'}`}>{t.side}</td>
                  <td className="px-3 py-[5px] tabular-nums text-foreground">{fmt(t.price, 2)}</td>
                  <td className="px-3 py-[5px] tabular-nums text-foreground">{t.amount}</td>
                  <td className="px-3 py-[5px] tabular-nums text-muted-foreground">{fmt(t.fee, 2)}</td>
                  <td className={`px-3 py-[5px] tabular-nums font-semibold ${t.pnl >= 0 ? 'text-positive' : 'text-destructive'}`}>
                    {t.pnl >= 0 ? '+' : ''}{fmt(t.pnl, 2)} USDT
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>
    </div>
  );
}
