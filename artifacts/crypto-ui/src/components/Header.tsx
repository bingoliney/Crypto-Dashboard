import React, { useState } from 'react';
import { Search, Menu } from 'lucide-react';
import { NavPanel } from './NavPanel';
import { Input } from '@/components/ui/input';

export function Header() {
  const [isNavOpen, setIsNavOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="flex h-16 items-center px-4 md:px-6 gap-4">
          <div className="flex-shrink-0 flex items-center">
            <span className="text-xl font-bold font-mono tracking-wider">NEXUS<span className="text-primary">.</span></span>
          </div>

          <div className="hidden md:flex flex-1 items-center justify-center gap-6">
            <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <button className="text-foreground border-b-2 border-primary py-5">All Markets</button>
              <button className="hover:text-foreground py-5 transition-colors">Favorites</button>
              <button className="hover:text-foreground py-5 transition-colors">Spot</button>
              <button className="hover:text-foreground py-5 transition-colors">Futures</button>
            </nav>
          </div>

          <div className="flex flex-1 items-center justify-end gap-4">
            <div className="relative w-full max-w-[200px] hidden sm:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search markets..."
                className="w-full bg-muted/50 border-none pl-9 h-9 text-sm focus-visible:ring-1 focus-visible:ring-primary rounded-full"
              />
            </div>
            
            <button
              onClick={() => setIsNavOpen(true)}
              className="p-2 rounded-full hover:bg-muted transition-colors flex-shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>
      
      <NavPanel isOpen={isNavOpen} onClose={() => setIsNavOpen(false)} />
    </>
  );
}