"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Network,
  Settings,
  Stethoscope,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  MODULE_LABELS,
  MODULE_PATHS,
  modulesForRole,
} from "@/lib/auth/rbac";
import type { ModuleId, Role } from "@/lib/types/entities";
import { useSession } from "@/lib/hooks/useSession";

const ICONS: Record<ModuleId, LucideIcon> = {
  dashboard: LayoutDashboard,
  clinico: Stethoscope,
  agenda: CalendarDays,
  educacao: BookOpen,
  rede: Network,
  financeiro: Wallet,
  configuracoes: Settings,
};

type Props = {
  role: Role;
};

export default function IconSidebar({ role }: Props) {
  const pathname = usePathname();
  const { session, logout } = useSession();
  const modules = modulesForRole(role);

  return (
    <aside className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-white/10 bg-sidebar px-2 md:bottom-auto md:top-0 md:h-screen md:w-[72px] md:flex-col md:justify-start md:border-t-0 md:px-0 md:py-5">
      <Link
        href="/dashboard"
        className="mb-0 hidden items-center justify-center md:mb-6 md:flex"
        title="fertify.ai"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-satoshi text-sm font-black text-accent-ink">
          f
        </span>
      </Link>

      <nav className="flex w-full items-center justify-around md:flex-1 md:flex-col md:justify-start md:gap-2">
        {modules.map((mod) => {
          const href = MODULE_PATHS[mod];
          const Icon = ICONS[mod];
          const active =
            pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={mod}
              href={href}
              title={MODULE_LABELS[mod]}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                active
                  ? "bg-white"
                  : "hover:bg-white/10"
              }`}
            >
              <Icon
                className="h-5 w-5"
                strokeWidth={active ? 2.4 : 2}
                color={active ? "#18181B" : "#D4F763"}
              />
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden flex-col items-center gap-3 md:flex">
        <button
          type="button"
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
          title="Sair"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
        </button>
        <div
          title={session?.fullName ?? "Usuário"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-white"
        >
          {(session?.fullName ?? "U")
            .split(" ")
            .slice(0, 2)
            .map((p) => p[0])
            .join("")
            .toUpperCase()}
        </div>
      </div>
    </aside>
  );
}
