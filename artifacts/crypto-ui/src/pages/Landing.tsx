import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { ArrowRight, TrendingUp, Shield, Zap, BarChart2, ChevronRight } from 'lucide-react';

/* ─── Animated counter hook ─── */
function useCounter(target: number, duration = 2000, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const p = Math.min((ts - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setValue(Math.floor(ease * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [start, target, duration]);
  return value;
}

/* ─── Floating coin data ─── */
const COINS = [
  { symbol: 'BTC', color: '#F7931A', size: 72, x: '10%',  y: '15%', delay: 0,   duration: 6   },
  { symbol: 'ETH', color: '#627EEA', size: 56, x: '82%',  y: '10%', delay: 0.8, duration: 7.5 },
  { symbol: 'SOL', color: '#14F195', size: 48, x: '70%',  y: '60%', delay: 1.5, duration: 5.5 },
  { symbol: 'BNB', color: '#F3BA2F', size: 44, x: '20%',  y: '72%', delay: 0.4, duration: 8   },
  { symbol: 'ADA', color: '#0033AD', size: 40, x: '88%',  y: '78%', delay: 2,   duration: 6.5 },
  { symbol: 'DOT', color: '#E6007A', size: 36, x: '5%',   y: '50%', delay: 1,   duration: 7   },
  { symbol: 'XRP', color: '#00AAE4', size: 34, x: '60%',  y: '20%', delay: 2.5, duration: 9   },
  { symbol: 'LINK',color: '#2A5ADA', size: 30, x: '35%',  y: '85%', delay: 1.8, duration: 6.8 },
];

/* ─── Top market pairs preview ─── */
const PREVIEW_PAIRS = [
  { symbol: 'BTC/USDT', price: '$64,230.50', change: '+2.45%', pos: true  },
  { symbol: 'ETH/USDT', price: '$3,450.75',  change: '-1.20%', pos: false },
  { symbol: 'SOL/USDT', price: '$145.20',    change: '+5.80%', pos: true  },
  { symbol: 'BNB/USDT', price: '$580.40',    change: '+0.50%', pos: true  },
];

/* ─── Features ─── */
const FEATURES = [
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Lightning Fast',
    desc: 'Execute trades in milliseconds. Sub-millisecond order matching engine built for high-frequency trading.',
    accent: '#14F195',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Bank-Grade Security',
    desc: 'Multi-layer encryption, cold storage, and real-time threat monitoring protecting your assets 24/7.',
    accent: '#627EEA',
  },
  {
    icon: <BarChart2 className="w-6 h-6" />,
    title: 'Pro Trading Tools',
    desc: 'Advanced charting, order book depth, real-time analytics, and customizable alerts — all in one place.',
    accent: '#F7931A',
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: 'Deep Liquidity',
    desc: 'Access the deepest crypto liquidity pools with tight spreads across 150+ perpetual markets.',
    accent: '#E6007A',
  },
];

/* ─── Floating coin component ─── */
function FloatingCoin({ coin }: { coin: typeof COINS[0] }) {
  return (
    <motion.div
      className="absolute pointer-events-none select-none"
      style={{ left: coin.x, top: coin.y }}
      initial={{ opacity: 0, scale: 0.3 }}
      animate={{
        opacity: [0, 0.85, 0.85, 0],
        scale: [0.3, 1, 1, 0.8],
        y: [0, -24, -8, -32],
      }}
      transition={{
        duration: coin.duration,
        delay: coin.delay,
        repeat: Infinity,
        repeatDelay: 1,
        ease: 'easeInOut',
      }}
    >
      <div
        className="relative flex items-center justify-center rounded-full font-bold text-white select-none"
        style={{
          width: coin.size,
          height: coin.size,
          background: `radial-gradient(circle at 35% 35%, ${coin.color}cc, ${coin.color}44)`,
          boxShadow: `0 0 ${coin.size * 0.6}px ${coin.color}55, 0 0 ${coin.size * 1.2}px ${coin.color}22`,
          fontSize: coin.size * 0.22,
          border: `1px solid ${coin.color}44`,
          backdropFilter: 'blur(4px)',
        }}
      >
        {coin.symbol}
      </div>
    </motion.div>
  );
}

/* ─── Stat card ─── */
function StatCard({ value, suffix, label, start }: { value: number; suffix: string; label: string; start: boolean }) {
  const count = useCounter(value, 1800, start);
  return (
    <div className="text-center px-6">
      <div className="text-3xl md:text-4xl font-extrabold font-mono tabular-nums text-foreground">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-sm text-muted-foreground mt-1 font-medium">{label}</div>
    </div>
  );
}

/* ─── Feature card ─── */
function FeatureCard({ feature, index }: { feature: typeof FEATURES[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 48 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="group relative rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm p-6 hover:border-border/80 transition-all duration-300 hover:-translate-y-1 cursor-default overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
        style={{ background: `radial-gradient(circle at 30% 30%, ${feature.accent}10, transparent 70%)` }}
      />
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 relative"
        style={{ background: `${feature.accent}18`, color: feature.accent, border: `1px solid ${feature.accent}30` }}
      >
        {feature.icon}
      </div>
      <h3 className="font-bold text-base text-foreground mb-2">{feature.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
    </motion.div>
  );
}

/* ─── Main Landing Page ─── */
export default function Landing() {
  const [, setLocation] = useLocation();
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true, margin: '-80px' });

  const words = ['Trade', 'Crypto', 'Like', 'a', 'Pro.'];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* ── Nav bar ── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/30 bg-background/70 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <span className="font-extrabold text-lg tracking-tight">
            NEXUS<span className="text-primary">.</span>
          </span>
          <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <button onClick={() => setLocation('/markets')} className="hover:text-foreground transition-colors">Markets</button>
            <button className="hover:text-foreground transition-colors">About</button>
            <button className="hover:text-foreground transition-colors">Docs</button>
          </div>
          <button
            onClick={() => setLocation('/markets')}
            className="flex items-center gap-1.5 bg-primary text-primary-foreground text-sm font-semibold px-4 py-2 rounded-xl hover:brightness-110 transition-all active:scale-95"
          >
            Launch App <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-24 overflow-hidden">

        {/* Radial glow blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
            style={{ background: 'radial-gradient(circle, hsl(185 96% 60% / 0.07) 0%, transparent 70%)' }} />
          <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] rounded-full"
            style={{ background: 'radial-gradient(circle, #627EEA18 0%, transparent 70%)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full"
            style={{ background: 'radial-gradient(circle, #F7931A12 0%, transparent 70%)' }} />
        </div>

        {/* Grid lines overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '60px 60px' }} />

        {/* Floating coins */}
        {COINS.map(coin => <FloatingCoin key={coin.symbol} coin={coin} />)}

        {/* Hero content */}
        <div className="relative z-10 max-w-4xl mx-auto px-5 text-center">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="inline-flex items-center gap-2 border border-primary/30 bg-primary/5 text-primary text-xs font-semibold px-4 py-1.5 rounded-full mb-8"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            150+ Perpetual Markets · Live Now
          </motion.div>

          {/* Main headline — staggered word reveal */}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mb-6">
            {words.map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.65, delay: 0.15 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className={`text-5xl sm:text-7xl font-extrabold tracking-tight leading-none ${
                  i === 1
                    ? 'bg-gradient-to-r from-primary via-blue-400 to-purple-400 bg-clip-text text-transparent'
                    : 'text-foreground'
                }`}
              >
                {word}
              </motion.span>
            ))}
          </div>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.75, ease: 'easeOut' }}
            className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed"
          >
            The next-generation crypto trading platform. Deep liquidity, real-time data, and professional tools — all in your pocket.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9, ease: 'easeOut' }}
            className="flex flex-col sm:flex-row gap-3 justify-center items-center"
          >
            <button
              onClick={() => setLocation('/markets')}
              className="group flex items-center gap-2 bg-primary text-primary-foreground font-bold px-8 py-4 rounded-2xl text-base hover:brightness-110 transition-all active:scale-95 shadow-[0_0_40px_hsl(185_96%_60%/0.3)]"
            >
              Start Trading
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setLocation('/markets')}
              className="flex items-center gap-2 border border-border/60 text-foreground font-semibold px-8 py-4 rounded-2xl text-base hover:bg-muted/30 hover:border-border transition-all active:scale-95"
            >
              View Markets
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Animated price ticker strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.3 }}
          className="absolute bottom-0 left-0 right-0 border-t border-border/40 bg-background/60 backdrop-blur-md overflow-hidden"
        >
          <div className="flex animate-[ticker_20s_linear_infinite]" style={{ width: 'max-content' }}>
            {[...PREVIEW_PAIRS, ...PREVIEW_PAIRS, ...PREVIEW_PAIRS].map((p, i) => (
              <div key={i} className="flex items-center gap-2 px-6 py-3 border-r border-border/20 shrink-0">
                <span className="text-xs font-bold text-foreground font-mono">{p.symbol}</span>
                <span className="text-xs font-mono text-muted-foreground">{p.price}</span>
                <span className={`text-xs font-semibold font-mono ${p.pos ? 'text-positive' : 'text-destructive'}`}>{p.change}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Stats ── */}
      <section ref={statsRef} className="py-20 border-y border-border/30 bg-card/30">
        <div className="max-w-4xl mx-auto px-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-border/30">
            <StatCard value={2400}  suffix="B+"  label="Total Volume Traded"  start={statsInView} />
            <StatCard value={150}   suffix="+"    label="Perpetual Markets"    start={statsInView} />
            <StatCard value={500}   suffix="K+"   label="Active Traders"       start={statsInView} />
            <StatCard value={99}    suffix=".9%"  label="Platform Uptime"      start={statsInView} />
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 max-w-6xl mx-auto px-5">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4 tracking-tight"
          >
            Everything you need to trade
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
            className="text-muted-foreground text-base max-w-lg mx-auto"
          >
            Professional-grade tools without the complexity. Built for traders of all levels.
          </motion.p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => <FeatureCard key={f.title} feature={f} index={i} />)}
        </div>
      </section>

      {/* ── Markets preview ── */}
      <section className="py-20 bg-card/20 border-y border-border/30">
        <div className="max-w-3xl mx-auto px-5">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-extrabold text-foreground mb-3 tracking-tight">Live Markets</h2>
            <p className="text-muted-foreground text-sm">Real-time prices across all major crypto assets</p>
          </motion.div>
          <div className="rounded-2xl border border-border/40 bg-background/60 backdrop-blur-sm overflow-hidden">
            {PREVIEW_PAIRS.map((pair, i) => (
              <motion.div
                key={pair.symbol}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: 'easeOut' }}
                onClick={() => setLocation('/markets')}
                className="flex items-center justify-between px-5 py-4 border-b last:border-0 border-border/30 hover:bg-muted/10 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                    style={{ background: ['#F7931A', '#627EEA', '#14F195', '#F3BA2F'][i] + '33', border: `1px solid ${['#F7931A', '#627EEA', '#14F195', '#F3BA2F'][i]}44`, color: ['#F7931A', '#627EEA', '#14F195', '#F3BA2F'][i] }}>
                    {pair.symbol.split('/')[0].slice(0,3)}
                  </div>
                  <span className="font-bold text-sm text-foreground font-mono">{pair.symbol}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm font-semibold text-foreground">{pair.price}</span>
                  <span className={`text-xs font-bold font-mono px-2 py-1 rounded-lg ${pair.pos ? 'text-positive bg-positive/10' : 'text-destructive bg-destructive/10'}`}>
                    {pair.change}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                </div>
              </motion.div>
            ))}
            <div
              onClick={() => setLocation('/markets')}
              className="flex items-center justify-center gap-2 px-5 py-3.5 text-sm text-primary font-semibold hover:bg-primary/5 transition-colors cursor-pointer"
            >
              View all markets <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at center, hsl(185 96% 60% / 0.06) 0%, transparent 70%)' }} />
        <div className="relative max-w-2xl mx-auto px-5 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-5xl font-extrabold text-foreground mb-5 tracking-tight"
          >
            Ready to start<br />
            <span className="bg-gradient-to-r from-primary via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              trading smarter?
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-muted-foreground mb-10 text-base leading-relaxed"
          >
            Join 500,000+ traders on Nexus. No signup required for the demo — just tap and trade.
          </motion.p>
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setLocation('/markets')}
            className="inline-flex items-center gap-3 bg-primary text-primary-foreground font-extrabold px-10 py-5 rounded-2xl text-lg shadow-[0_0_60px_hsl(185_96%_60%/0.35)] hover:brightness-110 transition-all"
          >
            Open the App
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border/30 py-8 px-5 text-center text-xs text-muted-foreground">
        <span className="font-bold text-foreground">NEXUS<span className="text-primary">.</span></span>
        {' '}© 2026 · Trade responsibly · Not financial advice
      </footer>

      <style>{`
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
      `}</style>
    </div>
  );
}
