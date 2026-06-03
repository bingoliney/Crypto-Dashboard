import React from 'react';
import { DesktopMarket } from '@/layouts/desktop/DesktopMarket';
import { MobileMarket } from '@/layouts/mobile/MobileMarket';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useMediaQuery } from '@/hooks/use-media-query';

export default function Market() {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Header />
      <main className="flex-1">
        {isDesktop ? <DesktopMarket /> : <MobileMarket />}
      </main>
      {!isDesktop && <BottomNav />}
    </div>
  );
}
