import { useLayoutEffect, useRef } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import HelpWidget from "@/components/HelpWidget";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import AutoComparatorPage from "./pages/AutoComparatorPage";
import Epargne from "./pages/Epargne";
import Home from "./pages/Home";
import InsuranceProductPage from "./pages/InsuranceProductPage";
import QuotePage from "./pages/QuotePage";

function ScrollToTop() {
  const [location] = useLocation();
  const pathname = location.split(/[?#]/, 1)[0];
  const previousPathname = useRef(pathname);

  useLayoutEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/comparateur-auto" component={AutoComparatorPage} />
      <Route path="/epargne" component={Epargne} />
      <Route path="/assurance/epargne" component={Epargne} />
      <Route path="/assurance/:slug" component={InsuranceProductPage} />
      <Route path="/devis/:slug" component={QuotePage} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <ScrollToTop />
          <Router />
          <HelpWidget />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
