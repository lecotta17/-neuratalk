"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Button from "@/components/fertify/Button";
import Field from "@/components/fertify/Field";
import { DEMO_USERS, ROLE_LABELS } from "@/lib/auth/rbac";
import { useMounted } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";

export default function LoginPage() {
  const { session, login, loginMagic } = useSession();
  const router = useRouter();
  const mounted = useMounted();
  const [email, setEmail] = useState("admin@fertify.ai");
  const [password, setPassword] = useState("demo123");
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  useEffect(() => {
    if (mounted && session) router.replace("/dashboard");
  }, [mounted, session, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "magic") {
        loginMagic(email);
        setMagicSent(true);
        setTimeout(() => router.push("/dashboard"), 900);
      } else {
        login(email, password);
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha no login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div
        className="relative hidden flex-col justify-between p-10 text-white lg:flex"
        style={{
          background:
            "linear-gradient(160deg, #1A1A2E 0%, #111 50%, #18181B 100%)",
        }}
      >
        <div className="font-satoshi text-2xl font-black tracking-tight">
          fertify<span className="text-accent">.ai</span>
        </div>
        <div>
          <h1 className="mb-4 max-w-md font-satoshi text-5xl font-black leading-[1.05] tracking-tight">
            A clínica de fertilidade, em um só lugar.
          </h1>
          <p className="max-w-md text-sm text-white/70">
            Ciclos FIV, agenda, educação, rede de afiliados e financeiro —
            com a clareza visual da Aura e dados reais de ponta a ponta.
          </p>
        </div>
        <p className="text-xs text-white/40">© fertify.ai · Demo PT-BR</p>
      </div>

      <div className="flex items-center justify-center bg-bg px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 lg:hidden">
            <div className="font-satoshi text-2xl font-black">
              fertify<span className="text-[#8aa82e]">.ai</span>
            </div>
          </div>
          <h2 className="page-title mb-2 !text-[32px]">Entrar</h2>
          <p className="mb-6 text-sm text-muted">
            Use e-mail e senha ou link mágico. Contas de demonstração abaixo.
          </p>

          <div className="mb-5 flex gap-2">
            <button
              type="button"
              onClick={() => setMode("password")}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                mode === "password"
                  ? "bg-ink text-white"
                  : "border border-card-border bg-card text-muted"
              }`}
            >
              E-mail e senha
            </button>
            <button
              type="button"
              onClick={() => setMode("magic")}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                mode === "magic"
                  ? "bg-ink text-white"
                  : "border border-card-border bg-card text-muted"
              }`}
            >
              Link mágico
            </button>
          </div>

          <form onSubmit={handleSubmit} className="card-surface flex flex-col gap-4 p-6">
            <Field
              label="E-mail"
              type="email"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@clinica.com"
            />
            {mode === "password" ? (
              <Field
                label="Senha"
                type="password"
                value={password}
                required
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            ) : null}
            {error ? (
              <p className="text-sm text-red-600">{error}</p>
            ) : null}
            {magicSent ? (
              <p className="text-sm text-ink">
                Link mágico simulado — entrando automaticamente…
              </p>
            ) : null}
            <Button
              type="submit"
              disabled={loading}
              className="w-full"
              variant="primary"
            >
              {loading
                ? "Entrando…"
                : mode === "magic"
                  ? "Enviar link mágico"
                  : "Entrar"}
            </Button>
          </form>

          <div className="mt-6">
            <p className="label-caps mb-3">Contas demo</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => {
                    setEmail(u.email);
                    setPassword("demo123");
                    setMode("password");
                  }}
                  className="card-surface px-3 py-2.5 text-left transition hover:scale-[1.02]"
                >
                  <div className="text-xs font-bold text-ink">{u.name}</div>
                  <div className="text-[11px] text-muted">
                    {ROLE_LABELS[u.role]}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
