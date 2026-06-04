import React from 'react';
import { useParams } from 'wouter';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { MobileTrade } from '@/layouts/mobile/trade/MobileTrade';
import { DesktopTrade } from '@/layouts/desktop/trade/DesktopTrade';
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
      <main className="flex-1 min-h-0">
        {isDesktop ? <DesktopTrade pair={pair} /> : <MobileTrade pair={pair} />}
      </main>
      {!isDesktop && <BottomNav />}
    </div>
  );
}
