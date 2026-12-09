import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import {
  ChartNoAxesCombined,
  CircleArrowDown,
  CircleArrowUp,
  ClipboardCheck,
  FileCheck2,
  House,
  Menu,
  ReceiptText,
  ShieldCheck,
  CircleUserRound,
  UsersRound,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const menuItems = [
  { path: "/", label: "Accueil", icon: House },
  { path: "/deposit", label: "Dépôt", icon: CircleArrowDown },
  { path: "/withdraw", label: "Retrait", icon: CircleArrowUp },
  { path: "/invest", label: "Investir", icon: ChartNoAxesCombined },
  { path: "/withdrawal-proofs", label: "Preuves de retrait", icon: FileCheck2 },
  { path: "/team", label: "Équipe", icon: UsersRound },
  { path: "/history", label: "Historique", icon: ReceiptText },
  { path: "/account", label: "Compte", icon: CircleUserRound },
];

interface AppSidebarProps {
  triggerClassName?: string;
}

export function AppSidebar({ triggerClassName = "" }: AppSidebarProps) {
  const { user } = useAuth();
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const visibleMenuItems = user?.isAdmin
    ? [
        ...menuItems,
        { path: "/admin", label: "Administration", icon: ShieldCheck },
        { path: "/admin/withdrawal-proofs", label: "Gérer les preuves", icon: ClipboardCheck },
      ]
    : menuItems;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Ouvrir le menu de navigation"
          data-testid="button-open-sidebar"
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-primary shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${triggerClassName}`}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[85vw] max-w-xs border-r border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
      >
        <div className="border-b border-sidebar-border px-5 pb-5 pt-7 pr-12">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-12 w-12 rounded-lg object-contain" alt="" />
            <div>
              <SheetTitle className="text-left text-lg font-bold text-sidebar-foreground">NBC</SheetTitle>
              <SheetDescription className="mt-1 text-left text-xs text-muted-foreground">
                Navigation principale
              </SheetDescription>
            </div>
          </div>
        </div>
        <nav aria-label="Menu latéral" className="grid gap-1 p-3">
          {visibleMenuItems.map(({ path, label, icon: Icon }) => {
            const isActive =
              location === path ||
              (path === "/team" && location.startsWith("/team/"));

            return (
              <Link
                key={path}
                href={path}
                aria-current={isActive ? "page" : undefined}
                data-testid={`sidebar-link-${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}`}
                onClick={() => setIsOpen(false)}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border shadow-sm transition-colors ${
                    isActive
                      ? "border-sidebar-primary/25 bg-sidebar-primary text-sidebar-primary-foreground"
                      : "border-sidebar-border bg-card text-primary group-hover:bg-sidebar-accent"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}