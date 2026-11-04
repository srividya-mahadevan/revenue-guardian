import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/command-center/AppSidebar";
import { MetricsGlossarySheet } from "@/components/command-center/MetricsGlossarySheet";
import { LiveSignalSeeder } from "@/components/command-center/LiveSignalSeeder";

interface AppLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-surface">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b border-border px-4 gap-3 sticky top-0 bg-background/85 backdrop-blur z-10">
            <SidebarTrigger />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold leading-none truncate">{title}</h1>
                {title === "Command Center" && <span className="flex items-center gap-2 shrink-0"><span className="h-2 w-2 rounded-full bg-primary" /><span className="text-xs text-muted-foreground whitespace-nowrap">Sample data</span></span>}
              </div>
              {subtitle && <p className="text-xs text-muted-foreground mt-0.5 truncate">{subtitle}</p>}
            </div>
            <div className="flex items-center gap-3">
              <LiveSignalSeeder />
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs text-muted-foreground">Live</span>
              </div>
              <MetricsGlossarySheet />
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 space-y-4">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
