import React, { useMemo, useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowUp, ArrowDown, TrendingUp, Plus, ArrowDownToLine, History, ArrowRight } from 'lucide-react';
import {
  SiBitcoin, SiEthereum, SiSolana, SiBinance, SiCardano,
} from 'react-icons/si';
import {
  holdings, totalValue, totalPnl, totalPnlPct,
  dailyPnl, dailyPnlPct, generatePortfolioHistory, recentActivity,
} from '@/data/portfolioData';

const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const fmtTs = (ts: number) => {
  const diff = Date.now() - ts;
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
};

type Range = '1D' | '1W' | '1M' | 'ALL';

const getCoinIcon = (symbol: string) => {
  const cls = 'w-8 h-8';
  if (symbol === 'BTC')  return <SiBitcoin  className={cls} style={{ color: '#F7931A' }} />;
  if (symbol === 'ETH')  return <SiEthereum  className={cls} style={{ color: '#627EEA' }} />;
  if (symbol === 'SOL')  return <SiSolana    className={cls} style={{ color: '#14F195' }} />;
  if (symbol === 'BNB')  return <SiBinance   className={cls} style={{ color: '#F3BA2F' }} />;
  if (symbol === 'ADA')  return <SiCardano   className={cls} style={{ color: '#5B8DFF' }} />;
  return <span className={`${cls} rounded-full bg-muted flex items-center justify-center text-xs font-bold`}>{symbol[0]}</span>;
};

const TX_COLORS: Record<string, string> = {
  buy: 'text-positive bg-positive/10',
  sell: 'text-destructive bg-destructive/10',
  deposit: 'text-primary bg-primary/10',
  withdraw: 'text-orange-400 bg-orange-400/10',
};

export function MobilePortfolio() {
  const [, setLocation] = useLocation();
  const [range, setRange] = useState<Range>('1M');
  const history = useMemo(() => generatePortfolioHistory(range === '1D' ? 1 : range === '1W' ? 7 : range === '1M' ? 30 : 90), [range]);

  /* SVG sparkline */
  const W = 390, H = 100;
  const PAD = 8;
  const minV = Math.min(...history.map(s => s.value));
  const maxV = Math.max(...history.map(s => s.value));
  const pts = history.map((s, i) => {
    const x = PAD + (i / (history.length - 1)) * (W - PAD * 2);
    const y = PAD + (1 - (s.value - minV) / (maxV - minV)) * (H - PAD * 2);
    return `${x},${y}`;
  });
  const polyline = pts.join(' ');
  const area     = `M${pts[0]} L${pts.join(' L')} L${W - PAD},${H} L${PAD},${H} Z`;
  const isUp     = history[history.length - 1].value >= history[0].value;
  const lineColor = isUp ? '#22c55e' : '#ef4444';
  const areaColor = isUp ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)';

  return (
    <div className="pb-32 min-h-screen bg-background" data-testid="mobile-portfolio">

      {/* ── Header ── */}
      <div className="px-4 pt-5 pb-2">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold mb-1">
          Total Portfolio Value
        </p>
        <div className="flex items-end gap-3">
          <span className="text-[32px] font-extrabold font-mono tabular-nums text-foreground leading-none">
            ${fmt(totalValue)}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <span className={`flex items-center gap-1 text-[13px] font-semibold font-mono ${isUp ? 'text-positive' : 'text-destructive'}`}>
            {isUp ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />}
            ${fmt(Math.abs(dailyPnl))} ({dailyPnlPct >= 0 ? '+' : ''}{dailyPnlPct.toFixed(2)}%) today
          </span>
          <span className="text-[11px] text-muted-foreground font-mono">
            All-time: <span className={totalPnl >= 0 ? 'text-positive' : 'text-destructive'}>
              {totalPnl >= 0 ? '+' : ''}${fmt(Math.abs(totalPnl))} ({totalPnlPct.toFixed(2)}%)
            </span>
          </span>
        </div>
      </div>

      {/* ── Range selector ── */}
      <div className="flex gap-1 px-4 mt-3">
        {(['1D', '1W', '1M', 'ALL'] as Range[]).map(r => (
          <button key={r} onClick={() => setRange(r)}
            className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
              range === r
                ? 'bg-primary/20 text-primary border border-primary/40'
                : 'text-muted-foreground hover:text-foreground'
            }`}>
            {r}
          </button>
        ))}
      </div>

      {/* ── Chart ── */}
      <div className="mx-4 mt-3 rounded-2xl overflow-hidden border border-border/30 bg-card/30">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#area-grad)" />
          <polyline points={polyline} fill="none" stroke={lineColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>

      {/* ── Quick actions ── */}
      <div className="flex gap-3 px-4 mt-4">
        {[
          { icon: <Plus className="w-4 h-4" />,            label: 'Deposit',  color: 'bg-primary/20 text-primary'          },
          { icon: <ArrowDownToLine className="w-4 h-4" />, label: 'Withdraw', color: 'bg-muted/60 text-muted-foreground'   },
          { icon: <TrendingUp className="w-4 h-4" />,      label: 'Trade',    color: 'bg-positive/20 text-positive',
            onClick: () => setLocation('/trade') },
          { icon: <History className="w-4 h-4" />,         label: 'History',  color: 'bg-muted/60 text-muted-foreground'   },
        ].map(a => (
          <button key={a.label} onClick={a.onClick}
            className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border border-border/30 transition-all hover:brightness-110 active:scale-95 ${a.color}`}>
            {a.icon}
            <span className="text-[10px] font-bold uppercase tracking-wide">{a.label}</span>
          </button>
        ))}
      </div>

      {/* ── Holdings ── */}
      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[13px] font-extrabold uppercase tracking-wider text-foreground">Holdings</h2>
          <span className="text-[11px] text-muted-foreground">{holdings.length} assets</span>
        </div>

        {/* Allocation bar */}
        <div className="flex rounded-full overflow-hidden h-2 mb-4 gap-px">
          {holdings.map(h => (
            <div key={h.id} style={{ width: `${h.allocation}%`, background: h.color }} className="transition-all" />
          ))}
        </div>

        {/* Holdings list */}
        <div className="space-y-2">
          {holdings.map(h => (
            <button key={h.id} onClick={() => setLocation(`/trade/${h.id}`)}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-card/40 border border-border/30 hover:border-border/70 hover:bg-card/70 transition-all active:scale-[0.98]">

              <div className="shrink-0 w-10 h-10 rounded-full bg-muted/30 flex items-center justify-center">
                {getCoinIcon(h.symbol)}
              </div>

              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[13px] text-foreground font-mono">{h.symbol}</span>
                  <span className="text-[10px] text-muted-foreground truncate">{h.name}</span>
                </div>
                <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                  {h.qty >= 1 ? fmt(h.qty, 2) : h.qty.toFixed(4)} · Avg ${fmt(h.avgBuy, h.avgBuy >= 1 ? 2 : 4)}
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-bold text-[13px] text-foreground font-mono tabular-nums">
                  ${fmt(h.value)}
                </div>
                <div className={`text-[11px] font-semibold font-mono flex items-center justify-end gap-0.5 ${h.pnl >= 0 ? 'text-positive' : 'text-destructive'}`}>
                  {h.pnl >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                  {h.pnl >= 0 ? '+' : ''}{fmt(Math.abs(h.pnl))} ({Math.abs(h.pnlPct).toFixed(1)}%)
                </div>
              </div>

              {/* Allocation dot */}
              <div className="shrink-0 flex flex-col items-end gap-1 ml-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: h.color }} />
                <span className="text-[9px] text-muted-foreground font-mono">{h.allocation.toFixed(1)}%</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Recent Activity ── */}
      <div className="px-4 mt-6 mb-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[13px] font-extrabold uppercase tracking-wider text-foreground">Recent Activity</h2>
          <button className="flex items-center gap-0.5 text-[11px] text-primary">
            View all <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-2">
          {recentActivity.map(tx => (
            <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl bg-card/30 border border-border/20">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold uppercase shrink-0 ${TX_COLORS[tx.type]}`}>
                {tx.type.slice(0, 1).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] font-semibold text-foreground capitalize">{tx.type}</span>
                  <span className="text-[11px] font-bold font-mono text-primary">{tx.symbol}</span>
                </div>
                <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                  {tx.qty >= 1 ? fmt(tx.qty, 2) : tx.qty.toFixed(4)} @ ${fmt(tx.price, tx.price >= 1 ? 2 : 4)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[12px] font-semibold font-mono text-foreground">${fmt(tx.total)}</div>
                <div className="text-[10px] text-muted-foreground">{fmtTs(tx.ts)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
