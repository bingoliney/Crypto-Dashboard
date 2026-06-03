import React from 'react';
import { BarChart2, ArrowLeftRight, BriefcaseBusiness } from 'lucide-react';

type Tab = 'market' | 'trade' | 'portfolio';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  {
    id: 'market',
    label: 'Markets',
    icon: <BarChart2 className="w-5 h-5" />,
  },
  {
    id: 'trade',
    label: 'Trade',
    icon: <ArrowLeftRight className="w-5 h-5" />,
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    icon: <BriefcaseBusiness className="w-5 h-5" />,
  },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/60 bg-background/80 backdrop-blur-xl"
      data-testid="bottom-nav"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-stretch h-16">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              data-testid={`button-tab-${tab.id}`}
              className={`flex-1 flex flex-col items-center justify-center gap-1 transition-all duration-200 relative focus:outline-none ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {/* Active indicator pill */}
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />
              )}
              <span className={`transition-transform duration-200 ${isActive ? 'scale-110' : 'scale-100'}`}>
                {tab.icon}
              </span>
              <span className={`text-[10px] font-semibold tracking-wide uppercase ${isActive ? 'text-primary' : ''}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
