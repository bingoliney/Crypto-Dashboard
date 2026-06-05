export interface Holding {
  id: string;
  symbol: string;
  name: string;
  color: string;
  qty: number;
  avgBuy: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPct: number;
  allocation: number; // percent of total portfolio
}

export interface PortfolioSnapshot {
  ts: number;
  value: number;
}

/* ── Holdings ── */
const RAW: Omit<Holding, 'value' | 'pnl' | 'pnlPct' | 'allocation'>[] = [
  { id: 'btc-usdt', symbol: 'BTC',  name: 'Bitcoin',      color: '#F7931A', qty: 0.1420, avgBuy: 58_400.00, currentPrice: 64_230.50 },
  { id: 'eth-usdt', symbol: 'ETH',  name: 'Ethereum',     color: '#627EEA', qty: 2.8500, avgBuy:  3_100.00, currentPrice:  3_450.75 },
  { id: 'sol-usdt', symbol: 'SOL',  name: 'Solana',       color: '#14F195', qty: 28.500, avgBuy:    118.00, currentPrice:    145.20 },
  { id: 'bnb-usdt', symbol: 'BNB',  name: 'BNB',          color: '#F3BA2F', qty: 5.2000, avgBuy:    510.00, currentPrice:    580.40 },
  { id: 'ada-usdt', symbol: 'ADA',  name: 'Cardano',      color: '#5B8DFF', qty: 1800.0, avgBuy:      0.38, currentPrice:      0.45 },
];

function buildHoldings(): Holding[] {
  const raw = RAW.map(r => {
    const value  = r.qty * r.currentPrice;
    const cost   = r.qty * r.avgBuy;
    const pnl    = value - cost;
    const pnlPct = (pnl / cost) * 100;
    return { ...r, value, pnl, pnlPct, allocation: 0 };
  });
  const total = raw.reduce((s, r) => s + r.value, 0);
  return raw.map(r => ({ ...r, allocation: (r.value / total) * 100 }));
}

export const holdings: Holding[] = buildHoldings();

export const totalValue   = holdings.reduce((s, h) => s + h.value, 0);
export const totalCost    = holdings.reduce((s, h) => s + h.qty * h.avgBuy, 0);
export const totalPnl     = totalValue - totalCost;
export const totalPnlPct  = (totalPnl / totalCost) * 100;
export const dailyPnl     = totalValue * 0.0245;  // mock 24h gain (same as BTC change)
export const dailyPnlPct  = 2.45;

/* ── 30-day portfolio value history ── */
export function generatePortfolioHistory(days = 30): PortfolioSnapshot[] {
  const now   = Date.now();
  const DAY   = 86_400_000;
  const start = totalValue * 0.72; // ~28% gain over 30 days
  const snapshots: PortfolioSnapshot[] = [];

  for (let i = days; i >= 0; i--) {
    const t       = now - i * DAY;
    const progress = (days - i) / days;
    const trend    = start + (totalValue - start) * progress;
    const noise    = trend * (Math.random() * 0.04 - 0.02);
    snapshots.push({ ts: t, value: trend + noise });
  }
  snapshots[snapshots.length - 1].value = totalValue;
  return snapshots;
}

/* ── Recent activity (mock transactions) ── */
export interface TxRecord {
  id: string;
  type: 'buy' | 'sell' | 'deposit' | 'withdraw';
  symbol: string;
  qty: number;
  price: number;
  total: number;
  ts: number;
}

export const recentActivity: TxRecord[] = [
  { id: 'tx1', type: 'buy',     symbol: 'BTC', qty: 0.012, price: 63_100, total: 757.20,  ts: Date.now() - 3_600_000  },
  { id: 'tx2', type: 'sell',    symbol: 'ETH', qty: 0.5,   price:  3_540, total: 1_770.00, ts: Date.now() - 14_400_000 },
  { id: 'tx3', type: 'buy',     symbol: 'SOL', qty: 5,     price:    140, total: 700.00,   ts: Date.now() - 86_400_000 },
  { id: 'tx4', type: 'deposit', symbol: 'USDT',qty: 2000,  price: 1,      total: 2_000.00, ts: Date.now() - 172_800_000},
  { id: 'tx5', type: 'buy',     symbol: 'BNB', qty: 2,     price:    505, total: 1_010.00, ts: Date.now() - 259_200_000},
];
