import { LayoutDashboard, Settings as SettingsIcon, AlertTriangle, ClipboardList, PlayCircle, Target, Users, Workflow, BookText, Activity } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { Link, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const operate = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
  { title: "Live Signals", url: "/signals", icon: AlertTriangle },
  { title: "Recovery Queue", url: "/recovery", icon: ClipboardList },
];

const measure = [
  { title: "Attribution", url: "/attribution", icon: Target },
  { title: "Accounts & Cohorts", url: "/accounts", icon: Users },
  { title: "Playbooks", url: "/playbooks", icon: Workflow },
];

const portfolio = [
  { title: "Product Philosophy", url: "/philosophy", icon: BookText },
  { title: "Demo Mode", url: "/demo", icon: PlayCircle },
];

const footer = [{ title: "Settings", url: "/settings", icon: SettingsIcon }];

function SectionMenu({ items }: { items: typeof operate }) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  return (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            asChild
            isActive={location.pathname === item.url}
            tooltip={collapsed ? item.title : undefined}
          >
            <NavLink
              to={item.url}
              end
              className="hover:bg-accent/60"
              activeClassName="bg-accent text-primary font-medium"
            >
              <item.icon className="mr-2 h-4 w-4" />
              {!collapsed && <span>{item.title}</span>}
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <Link to="/" className="flex items-center gap-2 px-4 py-4 border-b border-border hover:bg-accent/40 transition-colors">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm">
            <Activity className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold leading-none">Fidion</span>
              <span className="text-xs text-muted-foreground">Command Center</span>
            </div>
          )}
        </Link>

        <SidebarGroup>
          <SidebarGroupLabel>Operate</SidebarGroupLabel>
          <SidebarGroupContent>
            <SectionMenu items={operate} />
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Measure</SidebarGroupLabel>
          <SidebarGroupContent>
            <SectionMenu items={measure} />
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Portfolio</SidebarGroupLabel>
          <SidebarGroupContent>
            <SectionMenu items={portfolio} />
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SectionMenu items={footer} />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
