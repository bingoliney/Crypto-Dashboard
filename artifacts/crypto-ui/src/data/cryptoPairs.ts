export interface CryptoPair {
  id: string;
  symbol: string;
  base: string;
  quote: string;
  name: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  sparkline: number[];
}

const generateSparkline = (startPrice: number, trend: 'up' | 'down' | 'mixed'): number[] => {
  const points = [];
  let currentPrice = startPrice * (trend === 'up' ? 0.95 : trend === 'down' ? 1.05 : 1);
  for (let i = 0; i < 20; i++) {
    points.push(currentPrice);
    const volatility = currentPrice * 0.02;
    const bias = trend === 'up' ? 0.005 : trend === 'down' ? -0.005 : 0;
    currentPrice += (Math.random() - 0.5 + bias) * volatility;
  }
  // Ensure the last point matches current price exactly
  points[19] = startPrice;
  return points;
};

export const cryptoPairs: CryptoPair[] = [
  {
    id: 'btc-usdt',
    symbol: 'BTC/USDT',
    base: 'BTC',
    quote: 'USDT',
    name: 'Bitcoin',
    price: 64230.50,
    change24h: 2.45,
    volume24h: 32450000000,
    marketCap: 1250000000000,
    sparkline: generateSparkline(64230.50, 'up')
  },
  {
    id: 'eth-usdt',
    symbol: 'ETH/USDT',
    base: 'ETH',
    quote: 'USDT',
    name: 'Ethereum',
    price: 3450.75,
    change24h: -1.2,
    volume24h: 15200000000,
    marketCap: 415000000000,
    sparkline: generateSparkline(3450.75, 'down')
  },
  {
    id: 'sol-usdt',
    symbol: 'SOL/USDT',
    base: 'SOL',
    quote: 'USDT',
    name: 'Solana',
    price: 145.20,
    change24h: 5.8,
    volume24h: 4100000000,
    marketCap: 65000000000,
    sparkline: generateSparkline(145.20, 'up')
  },
  {
    id: 'bnb-usdt',
    symbol: 'BNB/USDT',
    base: 'BNB',
    quote: 'USDT',
    name: 'Binance Coin',
    price: 580.40,
    change24h: 0.5,
    volume24h: 1200000000,
    marketCap: 86000000000,
    sparkline: generateSparkline(580.40, 'mixed')
  },
  {
    id: 'xrp-usdt',
    symbol: 'XRP/USDT',
    base: 'XRP',
    quote: 'USDT',
    name: 'Ripple',
    price: 0.62,
    change24h: -0.8,
    volume24h: 1500000000,
    marketCap: 34000000000,
    sparkline: generateSparkline(0.62, 'down')
  },
  {
    id: 'ada-usdt',
    symbol: 'ADA/USDT',
    base: 'ADA',
    quote: 'USDT',
    name: 'Cardano',
    price: 0.45,
    change24h: 1.2,
    volume24h: 450000000,
    marketCap: 16000000000,
    sparkline: generateSparkline(0.45, 'mixed')
  },
  {
    id: 'avax-usdt',
    symbol: 'AVAX/USDT',
    base: 'AVAX',
    quote: 'USDT',
    name: 'Avalanche',
    price: 45.30,
    change24h: -3.4,
    volume24h: 600000000,
    marketCap: 17000000000,
    sparkline: generateSparkline(45.30, 'down')
  },
  {
    id: 'dot-usdt',
    symbol: 'DOT/USDT',
    base: 'DOT',
    quote: 'USDT',
    name: 'Polkadot',
    price: 7.20,
    change24h: 2.1,
    volume24h: 300000000,
    marketCap: 10000000000,
    sparkline: generateSparkline(7.20, 'up')
  },
  {
    id: 'matic-usdt',
    symbol: 'MATIC/USDT',
    base: 'MATIC',
    quote: 'USDT',
    name: 'Polygon',
    price: 0.72,
    change24h: -1.5,
    volume24h: 400000000,
    marketCap: 7000000000,
    sparkline: generateSparkline(0.72, 'down')
  },
  {
    id: 'link-usdt',
    symbol: 'LINK/USDT',
    base: 'LINK',
    quote: 'USDT',
    name: 'Chainlink',
    price: 18.40,
    change24h: 4.2,
    volume24h: 800000000,
    marketCap: 11000000000,
    sparkline: generateSparkline(18.40, 'up')
  },
  {
    id: 'doge-usdt',
    symbol: 'DOGE/USDT',
    base: 'DOGE',
    quote: 'USDT',
    name: 'Dogecoin',
    price: 0.15,
    change24h: 8.5,
    volume24h: 2100000000,
    marketCap: 22000000000,
    sparkline: generateSparkline(0.15, 'up')
  },
  {
    id: 'trx-usdt',
    symbol: 'TRX/USDT',
    base: 'TRX',
    quote: 'USDT',
    name: 'TRON',
    price: 0.12,
    change24h: 0.1,
    volume24h: 400000000,
    marketCap: 10000000000,
    sparkline: generateSparkline(0.12, 'mixed')
  },
  {
    id: 'ltc-usdt',
    symbol: 'LTC/USDT',
    base: 'LTC',
    quote: 'USDT',
    name: 'Litecoin',
    price: 82.50,
    change24h: -2.1,
    volume24h: 500000000,
    marketCap: 6000000000,
    sparkline: generateSparkline(82.50, 'down')
  },
  {
    id: 'bch-usdt',
    symbol: 'BCH/USDT',
    base: 'BCH',
    quote: 'USDT',
    name: 'Bitcoin Cash',
    price: 450.20,
    change24h: 1.8,
    volume24h: 350000000,
    marketCap: 8800000000,
    sparkline: generateSparkline(450.20, 'up')
  },
  {
    id: 'uni-usdt',
    symbol: 'UNI/USDT',
    base: 'UNI',
    quote: 'USDT',
    name: 'Uniswap',
    price: 11.20,
    change24h: -4.5,
    volume24h: 300000000,
    marketCap: 6700000000,
    sparkline: generateSparkline(11.20, 'down')
  }
];