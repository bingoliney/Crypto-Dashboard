import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Market from "@/pages/Market";
import Trade from "@/pages/Trade";
import Portfolio from "@/pages/Portfolio";

const queryClient = new QueryClient();

/* ── Transition variants ── */
/*
 * IMPORTANT: Do NOT add x/y/scale transforms here.
 * CSS `transform` creates a new containing block which breaks `position: fixed`
 * on child elements (BottomNav, floating Buy/Sell pill, etc.).
 * Opacity + blur only keeps the transition smooth without that side-effect.
 */
const variants = {
  initial: { opacity: 0, filter: 'blur(6px)' },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    filter: 'blur(4px)',
    transition: { duration: 0.16, ease: 'easeIn' },
  },
};

/* ── Router reads location so AnimatePresence re-keys on nav ── */
function AnimatedRoutes() {
  const [location] = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        style={{ minHeight: '100dvh' }}
      >
        <Switch>
          <Route path="/"              component={Landing}   />
          <Route path="/markets"       component={Market}    />
          <Route path="/trade"         component={Trade}     />
          <Route path="/trade/:pairId" component={Trade}     />
          <Route path="/portfolio"     component={Portfolio} />
          <Route component={NotFound} />
        </Switch>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="nexus-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AnimatedRoutes />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
