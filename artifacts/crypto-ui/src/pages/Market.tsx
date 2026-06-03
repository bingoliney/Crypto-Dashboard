import React, { useState } from 'react';
import { DesktopMarket } from '@/layouts/desktop/DesktopMarket';
import { MobileMarket } from '@/layouts/mobile/MobileMarket';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useMediaQuery } from '@/hooks/use-media-query';

type Tab = 'market' | 'trade' | 'portfolio';

export default function Market() {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [activeTab, setActiveTab] = useState<Tab>('market');

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Header />
      <main className="flex-1 overflow-x-hidden">
        {isDesktop ? (
          <DesktopMarket />
        ) : (
          <MobileMarket />
        )}
      </main>
      {!isDesktop && (
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      )}
    </div>
  );
}
