export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OrderBookEntry {
  price: number;
  size: number;
  total: number;
}

export interface RecentTrade {
  id: string;
  time: number;
  side: 'buy' | 'sell';
  price: number;
  size: number;
}

/* ── Candle generator ── */
const rng = (min: number, max: number) => min + Math.random() * (max - min);

export function generateCandles(startPrice: number, count = 60): Candle[] {
  const candles: Candle[] = [];
  let price = startPrice * 0.93;
  const now = Date.now();
  const interval = 60 * 60 * 1000; // 1h

  for (let i = count; i >= 0; i--) {
    const open = price;
    const move = (Math.random() - 0.47) * open * 0.022;
    const close = Math.max(open + move, open * 0.95);
    const bodyTop = Math.max(open, close);
    const bodyBot = Math.min(open, close);
    const high = bodyTop * (1 + rng(0.001, 0.01));
    const low  = bodyBot * (1 - rng(0.001, 0.01));
    const volume = rng(0.2, 1) * startPrice * 800;

    candles.push({ time: now - i * interval, open, high, low, close, volume });
    price = close;
  }
  return candles;
}

/* ── Order book generator ── */
export function generateOrderBook(midPrice: number, levels = 14): {
  asks: OrderBookEntry[];
  bids: OrderBookEntry[];
} {
  const asks: OrderBookEntry[] = [];
  const bids: OrderBookEntry[] = [];
  const tick = midPrice < 1 ? 0.0001 : midPrice < 10 ? 0.01 : midPrice < 1000 ? 0.1 : 1;

  let askTotal = 0;
  for (let i = 0; i < levels; i++) {
    const price = midPrice + tick * (i + 1);
    const size  = rng(0.1, 4.5);
    askTotal   += size;
    asks.push({ price, size: +size.toFixed(4), total: +askTotal.toFixed(4) });
  }

  let bidTotal = 0;
  for (let i = 0; i < levels; i++) {
    const price = midPrice - tick * (i + 1);
    const size  = rng(0.1, 5);
    bidTotal   += size;
    bids.push({ price, size: +size.toFixed(4), total: +bidTotal.toFixed(4) });
  }

  return { asks, bids };
}

/* ── Recent trades generator ── */
export function generateRecentTrades(midPrice: number, count = 30): RecentTrade[] {
  const trades: RecentTrade[] = [];
  const now = Date.now();
  let price = midPrice;

  for (let i = 0; i < count; i++) {
    const side  = Math.random() > 0.5 ? 'buy' : 'sell';
    const delta = (Math.random() - 0.5) * midPrice * 0.001;
    price = Math.max(price + delta, midPrice * 0.99);
    const size = +rng(0.01, 3).toFixed(4);

    trades.push({
      id: `trade-${i}`,
      time: now - i * rng(2000, 15000),
      side,
      price: +price.toFixed(midPrice < 1 ? 4 : 2),
      size,
    });
  }
  return trades;
}
