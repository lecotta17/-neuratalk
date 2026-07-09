"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMounted } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";

export default function HomePage() {
  const { session } = useSession();
  const router = useRouter();
  const mounted = useMounted();

  useEffect(() => {
    if (!mounted) return;
    router.replace(session ? "/dashboard" : "/login");
  }, [mounted, session, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg">
      <div className="label-caps">Redirecionando…</div>
    </div>
  );
}
