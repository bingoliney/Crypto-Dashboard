import React from 'react';
import { useParams } from 'wouter';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { MobileTrade } from '@/layouts/mobile/trade/MobileTrade';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cryptoPairs } from '@/data/cryptoPairs';

export default function Trade() {
  const params = useParams<{ pairId?: string }>();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const pair =
    cryptoPairs.find(p => p.id === params.pairId) ??
    cryptoPairs[0];

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Header />
      <main className="flex-1">
        {isDesktop ? (
          /* Desktop placeholder — trade page is mobile-focused */
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-muted-foreground gap-3">
            <p className="text-4xl">📊</p>
            <p className="text-lg font-semibold">Trading terminal</p>
            <p className="text-sm">Switch to mobile view for the full trading experience.</p>
          </div>
        ) : (
          <MobileTrade pair={pair} />
        )}
      </main>
      {!isDesktop && <BottomNav />}
    </div>
  );
}
