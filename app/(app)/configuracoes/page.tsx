"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import Button from "@/components/fertify/Button";
import Field from "@/components/fertify/Field";
import PageHeader from "@/components/fertify/PageHeader";
import StatusBadge from "@/components/fertify/StatusBadge";
import { ROLE_LABELS, modulesForRole, MODULE_LABELS } from "@/lib/auth/rbac";
import { resetDatabase, updateEntity } from "@/lib/data/store";
import { useEntities } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";
import type { Role } from "@/lib/types/entities";

export default function ConfiguracoesPage() {
  const { session, profile, logout } = useSession();
  const settings = useEntities("clinic_settings")[0];
  const profiles = useEntities("profiles");
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState("perfil");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [brand, setBrand] = useState({
    clinic_name: "",
    brand_accent: "#D4F763",
    custom_domain: "",
    support_email: "",
  });
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.full_name);
      setPhone(profile.phone ?? "");
    }
  }, [profile]);

  useEffect(() => {
    if (settings) {
      setBrand({
        clinic_name: settings.clinic_name,
        brand_accent: settings.brand_accent,
        custom_domain: settings.custom_domain ?? "",
        support_email: settings.support_email ?? "",
      });
    }
  }, [settings]);

  const roles = Object.keys(ROLE_LABELS) as Role[];

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    updateEntity("profiles", profile.id, {
      full_name: name,
      phone,
    });
    setSaved("Perfil atualizado.");
    setTimeout(() => setSaved(""), 2000);
  }

  function saveBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    updateEntity("clinic_settings", settings.id, {
      clinic_name: brand.clinic_name,
      brand_accent: brand.brand_accent,
      custom_domain: brand.custom_domain,
      support_email: brand.support_email,
    });
    setSaved("Identidade salva.");
    setTimeout(() => setSaved(""), 2000);
  }

  return (
    <div>
      <PageHeader
        title="Configurações"
        tabs={[
          { id: "perfil", label: "Perfil" },
          { id: "permissoes", label: "Papéis" },
          { id: "marca", label: "Marca" },
          { id: "dominios", label: "Domínios" },
        ]}
        activeTab={tab}
        onTabChange={setTab}
      />

      {saved ? (
        <div className="mb-4 rounded-full bg-accent/50 px-4 py-2 text-sm font-medium text-accent-ink">
          {saved}
        </div>
      ) : null}

      {tab === "perfil" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <form onSubmit={saveProfile} className="card-surface flex flex-col gap-4 p-6">
            <Field
              label="Nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label className="flex flex-col gap-1.5">
              <span className="label-caps">E-mail</span>
              <input
                value={session?.email ?? ""}
                disabled
                className="w-full rounded-xl border border-card-border bg-bg px-3.5 py-2.5 text-sm text-muted"
              />
            </label>
            <Field
              label="Telefone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div>
              <p className="label-caps mb-2">Papel</p>
              <StatusBadge status={session?.role ?? "admin"} />
              <p className="mt-2 text-sm text-muted">
                {session ? ROLE_LABELS[session.role] : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">Salvar perfil</Button>
              <Button
                variant="outline"
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                Tema: {theme === "dark" ? "Escuro" : "Claro"}
              </Button>
              <Button
                variant="ghost"
                type="button"
                onClick={() => {
                  logout();
                  window.location.href = "/login";
                }}
              >
                Sair
              </Button>
            </div>
          </form>
          <div className="card-surface p-5">
            <p className="label-caps mb-3">Módulos liberados</p>
            <ul className="flex flex-col gap-2">
              {session
                ? modulesForRole(session.role).map((m) => (
                    <li
                      key={m}
                      className="rounded-xl bg-bg px-3 py-2 text-sm font-medium"
                    >
                      {MODULE_LABELS[m]}
                    </li>
                  ))
                : null}
            </ul>
          </div>
        </div>
      )}

      {tab === "permissoes" && (
        <div className="grid gap-3 md:grid-cols-2">
          {roles.map((role) => (
            <div key={role} className="card-surface p-5">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-bold">{ROLE_LABELS[role]}</h3>
                <span className="text-xs text-muted">
                  {profiles.filter((p) => p.role === role).length} usuários
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {modulesForRole(role).map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-bg px-2.5 py-1 text-[11px] font-medium"
                  >
                    {MODULE_LABELS[m]}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {session?.role === "admin" ? (
            <div className="card-surface p-5 md:col-span-2">
              <h3 className="mb-2 font-bold">Dados de demonstração</h3>
              <p className="mb-4 text-sm text-muted">
                Recarrega o seed Base44-mock (pacientes, ciclos, cursos, etc.).
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  resetDatabase();
                  setSaved("Base de dados restaurada.");
                  setTimeout(() => setSaved(""), 2000);
                }}
              >
                Restaurar seed
              </Button>
            </div>
          ) : null}
        </div>
      )}

      {tab === "marca" && (
        <form
          onSubmit={saveBrand}
          className="card-surface mx-auto flex max-w-xl flex-col gap-4 p-6"
        >
          <Field
            label="Nome da clínica"
            value={brand.clinic_name}
            onChange={(e) =>
              setBrand({ ...brand, clinic_name: e.target.value })
            }
          />
          <Field
            label="Cor de destaque"
            type="color"
            value={brand.brand_accent}
            onChange={(e) =>
              setBrand({ ...brand, brand_accent: e.target.value })
            }
          />
          <Field
            label="E-mail de suporte"
            type="email"
            value={brand.support_email}
            onChange={(e) =>
              setBrand({ ...brand, support_email: e.target.value })
            }
          />
          <div
            className="rounded-2xl p-5 text-white"
            style={{
              background:
                "linear-gradient(135deg, #1A1A2E 0%, #111 100%)",
            }}
          >
            <p className="text-xs uppercase tracking-wide text-white/50">
              Prévia
            </p>
            <p className="font-satoshi text-2xl font-black">
              {brand.clinic_name || "fertify.ai"}
            </p>
            <span
              className="mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold text-accent-ink"
              style={{ background: brand.brand_accent }}
            >
              CTA primário
            </span>
          </div>
          <Button type="submit" disabled={session?.role !== "admin"}>
            Salvar identidade
          </Button>
        </form>
      )}

      {tab === "dominios" && (
        <form
          onSubmit={saveBrand}
          className="card-surface mx-auto flex max-w-xl flex-col gap-4 p-6"
        >
          <Field
            label="Domínio personalizado"
            value={brand.custom_domain}
            onChange={(e) =>
              setBrand({ ...brand, custom_domain: e.target.value })
            }
            placeholder="app.suaclinica.com.br"
          />
          <p className="text-sm text-muted">
            Configure o DNS (CNAME) apontando para a plataforma. Persistência
            local/Base44 — conexão Supabase futura sem reestruturar entidades.
          </p>
          <div className="rounded-2xl bg-bg px-4 py-3 text-sm">
            <span className="font-bold">Status:</span>{" "}
            {brand.custom_domain ? "Aguardando DNS" : "Não configurado"}
          </div>
          <Button type="submit" disabled={session?.role !== "admin"}>
            Salvar domínio
          </Button>
        </form>
      )}
    </div>
  );
}
