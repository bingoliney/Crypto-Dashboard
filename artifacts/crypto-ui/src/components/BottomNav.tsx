import React from 'react';
import { BarChart2, ArrowLeftRight, BriefcaseBusiness } from 'lucide-react';
import { useLocation } from 'wouter';

const tabs = [
  { id: 'market',    label: 'Markets',   icon: BarChart2,         path: '/markets'   },
  { id: 'trade',     label: 'Trade',     icon: ArrowLeftRight,    path: '/trade'     },
  { id: 'portfolio', label: 'Portfolio', icon: BriefcaseBusiness, path: '/portfolio' },
] as const;

export function BottomNav() {
  const [location, setLocation] = useLocation();

  const activeId = (() => {
    if (location.startsWith('/trade'))     return 'trade';
    if (location.startsWith('/portfolio')) return 'portfolio';
    if (location.startsWith('/markets'))   return 'market';
    return 'market';
  })();

  return (
    /* Floating pill — lifted 20px off the screen edge with margins on each side */
    <div
      className="fixed bottom-5 left-4 right-4 z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      data-testid="bottom-nav"
    >
      <nav className="flex items-center justify-around bg-card border border-white/10 rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.7)] px-2 py-1.5">
        {tabs.map(tab => {
          const isActive = activeId === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setLocation(tab.path)}
              data-testid={`button-tab-${tab.id}`}
              className={`flex-1 flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 focus:outline-none ${
                isActive
                  ? 'bg-primary/20 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : 'scale-100'}`} />
              <span className="text-[9px] font-bold tracking-wide uppercase leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
