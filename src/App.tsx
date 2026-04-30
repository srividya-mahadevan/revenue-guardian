import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppErrorBoundary } from "@/components/command-center/AppErrorBoundary";
import { DemoTourProvider } from "@/lib/demoTour";
import { DemoTourNarrator } from "@/components/command-center/DemoTourNarrator";
import Landing from "./pages/Landing.tsx";
import Index from "./pages/Index.tsx";
import Philosophy from "./pages/Philosophy.tsx";
import Settings from "./pages/Settings.tsx";
import NotFound from "./pages/NotFound.tsx";
import Signals from "./pages/Signals.tsx";
import Recovery from "./pages/Recovery.tsx";
import Playbooks from "./pages/Playbooks.tsx";
import Attribution from "./pages/Attribution.tsx";
import Accounts from "./pages/Accounts.tsx";
import Demo from "./pages/Demo.tsx";
import Unsubscribe from "./pages/Unsubscribe.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AppErrorBoundary>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <DemoTourProvider>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/dashboard" element={<Index />} />
              <Route path="/philosophy" element={<Philosophy />} />
              <Route path="/signals" element={<Signals />} />
              <Route path="/recovery" element={<Recovery />} />
              <Route path="/playbooks" element={<Playbooks />} />
              <Route path="/attribution" element={<Attribution />} />
              <Route path="/accounts" element={<Accounts />} />
              <Route path="/demo" element={<Demo />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/unsubscribe" element={<Unsubscribe />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <DemoTourNarrator />
          </DemoTourProvider>
        </BrowserRouter>
      </AppErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
