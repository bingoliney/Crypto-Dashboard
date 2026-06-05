import React, { useMemo, useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowUp, ArrowDown, Plus, ArrowDownToLine, TrendingUp, ArrowRight } from 'lucide-react';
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
  const cls = 'w-7 h-7';
  if (symbol === 'BTC')  return <SiBitcoin  className={cls} style={{ color: '#F7931A' }} />;
  if (symbol === 'ETH')  return <SiEthereum  className={cls} style={{ color: '#627EEA' }} />;
  if (symbol === 'SOL')  return <SiSolana    className={cls} style={{ color: '#14F195' }} />;
  if (symbol === 'BNB')  return <SiBinance   className={cls} style={{ color: '#F3BA2F' }} />;
  if (symbol === 'ADA')  return <SiCardano   className={cls} style={{ color: '#5B8DFF' }} />;
  return <span className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{symbol[0]}</span>;
};

const TX_COLORS: Record<string, string> = {
  buy: 'text-positive bg-positive/10',
  sell: 'text-destructive bg-destructive/10',
  deposit: 'text-primary bg-primary/10',
  withdraw: 'text-orange-400 bg-orange-400/10',
};

export function DesktopPortfolio() {
  const [, setLocation] = useLocation();
  const [range, setRange] = useState<Range>('1M');
  const history = useMemo(() => generatePortfolioHistory(
    range === '1D' ? 1 : range === '1W' ? 7 : range === '1M' ? 30 : 90
  ), [range]);

  const isUp = dailyPnl >= 0;

  /* SVG chart */
  const W = 800, H = 160, PAD = 12;
  const minV = Math.min(...history.map(s => s.value));
  const maxV = Math.max(...history.map(s => s.value));
  const pts  = history.map((s, i) => {
    const x = PAD + (i / (history.length - 1)) * (W - PAD * 2);
    const y = PAD + (1 - (s.value - minV) / (maxV - minV)) * (H - PAD * 2);
    return `${x},${y}`;
  });
  const polyline = pts.join(' ');
  const area     = `M${pts[0]} L${pts.join(' L')} L${W - PAD},${H} L${PAD},${H} Z`;
  const lineColor = isUp ? '#22c55e' : '#ef4444';

  /* Allocation donut (simple SVG) */
  const RADIUS = 56, CX = 70, CY = 70;
  const circumference = 2 * Math.PI * RADIUS;
  let offset = 0;
  const segments = holdings.map(h => {
    const dash   = (h.allocation / 100) * circumference;
    const gap    = circumference - dash;
    const seg    = { color: h.color, dash, gap, offset };
    offset += dash;
    return seg;
  });

  return (
    <div className="flex flex-col bg-background" style={{ height: 'calc(100vh - 64px)' }}>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto px-6 py-5 space-y-6">

          {/* ── Top row: balance + quick actions ── */}
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold mb-1">
                Total Portfolio Value
              </p>
              <div className="flex items-end gap-4">
                <span className="text-[38px] font-extrabold font-mono text-foreground leading-none tabular-nums">
                  ${fmt(totalValue)}
                </span>
                <div className={`flex items-center gap-1 text-[14px] font-semibold font-mono pb-1 ${isUp ? 'text-positive' : 'text-destructive'}`}>
                  {isUp ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                  ${fmt(Math.abs(dailyPnl))} ({dailyPnlPct >= 0 ? '+' : ''}{dailyPnlPct.toFixed(2)}%) today
                </div>
              </div>
              <p className="text-[12px] text-muted-foreground font-mono mt-1">
                All-time P&amp;L:&nbsp;
                <span className={totalPnl >= 0 ? 'text-positive font-semibold' : 'text-destructive font-semibold'}>
                  {totalPnl >= 0 ? '+' : ''}${fmt(Math.abs(totalPnl))} ({totalPnlPct.toFixed(2)}%)
                </span>
              </p>
            </div>

            <div className="flex gap-2">
              {[
                { icon: <Plus className="w-4 h-4" />,            label: 'Deposit',  cls: 'bg-primary text-primary-foreground hover:brightness-110' },
                { icon: <ArrowDownToLine className="w-4 h-4" />, label: 'Withdraw', cls: 'bg-muted text-foreground hover:bg-muted/70'              },
                { icon: <TrendingUp className="w-4 h-4" />,      label: 'Trade',    cls: 'bg-positive text-positive-foreground hover:brightness-110',
                  onClick: () => setLocation('/trade') },
              ].map(a => (
                <button key={a.label} onClick={a.onClick}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[12px] font-bold uppercase tracking-wide transition-all active:scale-95 ${a.cls}`}>
                  {a.icon} {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Main 2-col grid ── */}
          <div className="grid gap-5" style={{ gridTemplateColumns: '1fr 320px' }}>

            {/* ── Left: chart + holdings ── */}
            <div className="space-y-5">

              {/* Chart card */}
              <div className="rounded-2xl border border-border/40 bg-card/30 overflow-hidden">
                <div className="flex items-center justify-between px-5 pt-4 pb-2">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground">Portfolio Performance</span>
                  <div className="flex gap-1">
                    {(['1D', '1W', '1M', 'ALL'] as Range[]).map(r => (
                      <button key={r} onClick={() => setRange(r)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                          range === r
                            ? 'bg-primary/20 text-primary border border-primary/40'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                        }`}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{ height: 160 }}>
                  <defs>
                    <linearGradient id="desk-area-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={lineColor} stopOpacity="0.22" />
                      <stop offset="100%" stopColor={lineColor} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d={area} fill="url(#desk-area-grad)" />
                  <polyline points={polyline} fill="none" stroke={lineColor} strokeWidth="2.5"
                    strokeLinejoin="round" strokeLinecap="round" />
                </svg>
              </div>

              {/* Holdings table */}
              <div className="rounded-2xl border border-border/40 bg-card/20 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-border/40">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-foreground">Holdings</span>
                  <span className="text-[11px] text-muted-foreground">{holdings.length} assets</span>
                </div>
                <table className="w-full text-[12px] font-mono">
                  <thead className="bg-muted/10 border-b border-border/30">
                    <tr className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      <th className="px-5 py-2.5 text-left font-semibold">Asset</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Holdings</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Avg Buy</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Current</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Value</th>
                      <th className="px-3 py-2.5 text-right font-semibold">P&amp;L</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Alloc.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map(h => (
                      <tr key={h.id}
                        onClick={() => setLocation(`/trade/${h.id}`)}
                        className="border-b border-border/20 hover:bg-muted/10 transition-colors cursor-pointer group">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-muted/30 flex items-center justify-center shrink-0">
                              {getCoinIcon(h.symbol)}
                            </div>
                            <div>
                              <span className="font-bold text-[13px] text-foreground group-hover:text-primary transition-colors">{h.symbol}</span>
                              <div className="text-[10px] text-muted-foreground">{h.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right text-foreground tabular-nums">
                          {h.qty >= 1 ? fmt(h.qty, 4) : h.qty.toFixed(5)}
                        </td>
                        <td className="px-3 py-3 text-right text-muted-foreground tabular-nums">
                          ${fmt(h.avgBuy, h.avgBuy >= 1 ? 2 : 4)}
                        </td>
                        <td className="px-3 py-3 text-right text-foreground tabular-nums">
                          ${fmt(h.currentPrice, h.currentPrice >= 1 ? 2 : 4)}
                        </td>
                        <td className="px-3 py-3 text-right font-semibold text-foreground tabular-nums">
                          ${fmt(h.value)}
                        </td>
                        <td className={`px-3 py-3 text-right font-semibold tabular-nums ${h.pnl >= 0 ? 'text-positive' : 'text-destructive'}`}>
                          <div>{h.pnl >= 0 ? '+' : ''}${fmt(Math.abs(h.pnl))}</div>
                          <div className="text-[10px] opacity-80">{h.pnlPct >= 0 ? '+' : ''}{h.pnlPct.toFixed(2)}%</div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-12 h-1.5 rounded-full bg-muted/40 overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${h.allocation}%`, background: h.color }} />
                            </div>
                            <span className="text-muted-foreground tabular-nums w-8 text-right">{h.allocation.toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── Right sidebar: donut + activity ── */}
            <div className="space-y-5">

              {/* Allocation donut */}
              <div className="rounded-2xl border border-border/40 bg-card/30 p-5">
                <p className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground mb-4">Allocation</p>

                <div className="flex items-center gap-4">
                  <svg width={140} height={140} viewBox="0 0 140 140" className="shrink-0">
                    <circle cx={CX} cy={CY} r={RADIUS} fill="none" stroke="hsl(var(--muted))" strokeWidth="14" opacity="0.3" />
                    {segments.map((seg, i) => (
                      <circle key={i} cx={CX} cy={CY} r={RADIUS}
                        fill="none" stroke={seg.color} strokeWidth="14"
                        strokeDasharray={`${seg.dash} ${seg.gap}`}
                        strokeDashoffset={-seg.offset}
                        transform={`rotate(-90 ${CX} ${CY})`}
                        strokeLinecap="butt"
                      />
                    ))}
                    <text x={CX} y={CY - 6} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="11" fontWeight="bold" fontFamily="monospace">
                      ${(totalValue / 1000).toFixed(1)}K
                    </text>
                    <text x={CX} y={CY + 9} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="monospace">
                      Total
                    </text>
                  </svg>

                  <div className="flex-1 space-y-2">
                    {holdings.map(h => (
                      <div key={h.id} className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: h.color }} />
                        <span className="text-[11px] font-mono font-semibold text-foreground flex-1">{h.symbol}</span>
                        <span className="text-[11px] font-mono text-muted-foreground">{h.allocation.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats cards */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Total Invested', val: `$${fmt(holdings.reduce((s,h) => s + h.qty * h.avgBuy, 0))}`, sub: 'Cost basis', col: '' },
                  { label: 'Total P&L',       val: `${totalPnl >= 0 ? '+' : ''}$${fmt(Math.abs(totalPnl))}`, sub: `${totalPnlPct.toFixed(2)}%`, col: totalPnl >= 0 ? 'text-positive' : 'text-destructive' },
                  { label: 'Best Asset',      val: 'SOL',  sub: '+22.88%', col: 'text-positive' },
                  { label: 'Assets',           val: `${holdings.length}`, sub: 'Holdings', col: '' },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border border-border/30 bg-card/30 p-3">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">{s.label}</p>
                    <p className={`text-[16px] font-extrabold font-mono ${s.col || 'text-foreground'}`}>{s.val}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{s.sub}</p>
                  </div>
                ))}
              </div>

              {/* Recent activity */}
              <div className="rounded-2xl border border-border/40 bg-card/20 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-foreground">Activity</span>
                  <button className="flex items-center gap-0.5 text-[11px] text-primary">
                    All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="divide-y divide-border/20">
                  {recentActivity.map(tx => (
                    <div key={tx.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/10 transition-colors">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold uppercase shrink-0 ${TX_COLORS[tx.type]}`}>
                        {tx.type[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-[11px] font-semibold text-foreground capitalize">{tx.type}</span>
                          <span className="text-[10px] font-bold font-mono text-primary">{tx.symbol}</span>
                        </div>
                        <div className="text-[9px] text-muted-foreground font-mono">{fmtTs(tx.ts)}</div>
                      </div>
                      <span className="text-[11px] font-semibold font-mono text-foreground shrink-0">${fmt(tx.total)}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
