"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import IconSidebar from "@/components/fertify/IconSidebar";
import { canAccessModule, MODULE_PATHS } from "@/lib/auth/rbac";
import type { ModuleId } from "@/lib/types/entities";
import { useMounted } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";

function moduleFromPath(pathname: string): ModuleId | null {
  const entry = (Object.entries(MODULE_PATHS) as [ModuleId, string][]).find(
    ([, path]) => pathname === path || pathname.startsWith(`${path}/`)
  );
  return entry?.[0] ?? null;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useMounted();

  useEffect(() => {
    if (!mounted) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    const mod = moduleFromPath(pathname);
    if (mod && !canAccessModule(session.role, mod)) {
      router.replace("/dashboard");
    }
  }, [mounted, session, pathname, router]);

  if (!mounted || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="label-caps">Carregando fertify.ai…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <IconSidebar role={session.role} />
      <main className="min-h-screen px-4 pb-24 pt-6 md:ml-[72px] md:px-8 md:pb-8 md:pt-8">
        <div className="mx-auto max-w-[1400px]">{children}</div>
      </main>
    </div>
  );
}
