import React from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { MobilePortfolio } from '@/layouts/mobile/MobilePortfolio';
import { DesktopPortfolio } from '@/layouts/desktop/DesktopPortfolio';
import { useMediaQuery } from '@/hooks/use-media-query';

export default function Portfolio() {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Header />
      <main className="flex-1 min-h-0">
        {isDesktop ? <DesktopPortfolio /> : <MobilePortfolio />}
      </main>
      {!isDesktop && <BottomNav />}
    </div>
  );
}
