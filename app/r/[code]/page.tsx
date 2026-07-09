"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/fertify/Button";
import Field from "@/components/fertify/Field";
import { createEntity } from "@/lib/data/store";
import { useEntities } from "@/lib/hooks/useEntities";
import { useMounted } from "@/lib/hooks/useEntities";

export default function ReferralLandingPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const mounted = useMounted();
  const affiliates = useEntities("fertify_affiliates");
  const profiles = useEntities("profiles");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);

  const affiliate = affiliates.find(
    (a) => a.code.toLowerCase() === params.code.toLowerCase()
  );
  const affiliateProfile = profiles.find(
    (p) => p.id === affiliate?.profile_id
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!affiliate) return;
    createEntity("fertify_referrals", {
      affiliate_id: affiliate.id,
      referred_email: email,
      status: "pendente",
    });
    // Optionally create a lead patient profile for demo conversion path
    createEntity("profiles", {
      email,
      full_name: name || email.split("@")[0],
      role: "patient",
      clinic_id: "clinic_1",
      active: true,
      notes: `Indicação via ${affiliate.code}`,
    });
    setDone(true);
  }

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="label-caps">Carregando…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <div
        className="px-6 py-16 text-white md:px-12"
        style={{
          background:
            "linear-gradient(160deg, #1A1A2E 0%, #111 50%, #18181B 100%)",
        }}
      >
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 font-satoshi text-2xl font-black">
            fertify<span className="text-accent">.ai</span>
          </div>
          <h1 className="mb-4 font-satoshi text-4xl font-black tracking-tight md:text-5xl">
            Sua jornada de fertilidade começa aqui
          </h1>
          <p className="max-w-xl text-sm text-white/70">
            {affiliate
              ? `Você foi indicada por ${affiliateProfile?.full_name ?? "nossa rede"} (código ${affiliate.code}).`
              : "Link de indicação inválido ou inativo."}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-lg px-6 py-10">
        {!affiliate ? (
          <div className="card-surface p-6 text-center">
            <p className="mb-4 text-sm text-muted">
              Não encontramos este código de afiliada.
            </p>
            <Button href="/login">Ir para o login</Button>
          </div>
        ) : done ? (
          <div className="card-surface p-6 text-center">
            <h2 className="mb-2 font-satoshi text-2xl font-bold">
              Indicação registrada
            </h2>
            <p className="mb-5 text-sm text-muted">
              A clínica entrará em contato. Você também pode acessar a
              plataforma com este e-mail após ativação.
            </p>
            <Button onClick={() => router.push("/login")}>Ir para login</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="card-surface flex flex-col gap-4 p-6">
            <h2 className="font-satoshi text-xl font-bold">Quero ser paciente</h2>
            <Field
              label="Nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
            />
            <Field
              label="E-mail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@email.com"
            />
            <Button type="submit">Enviar indicação</Button>
          </form>
        )}
      </div>
    </div>
  );
}
