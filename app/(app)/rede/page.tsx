"use client";

import { useMemo, useState } from "react";
import { Copy, Link2 } from "lucide-react";
import Button from "@/components/fertify/Button";
import DataTable from "@/components/fertify/DataTable";
import Field from "@/components/fertify/Field";
import KpiCard from "@/components/fertify/KpiCard";
import Modal from "@/components/fertify/Modal";
import PageHeader from "@/components/fertify/PageHeader";
import StatusBadge from "@/components/fertify/StatusBadge";
import { createEntity, updateEntity } from "@/lib/data/store";
import { useEntities } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { Network, Users, Wallet } from "lucide-react";

export default function RedePage() {
  const { session } = useSession();
  const affiliates = useEntities("fertify_affiliates");
  const referrals = useEntities("fertify_referrals");
  const commissions = useEntities("fertify_commissions");
  const profiles = useEntities("profiles");
  const [tab, setTab] = useState("visao");
  const [convertOpen, setConvertOpen] = useState(false);
  const [selectedReferral, setSelectedReferral] = useState<string | null>(null);
  const [patientId, setPatientId] = useState("");
  const [copied, setCopied] = useState(false);

  const myAffiliate = affiliates.find(
    (a) => a.profile_id === session?.profileId
  );
  const isAffiliateOnly = session?.role === "affiliate";
  const affiliate = isAffiliateOnly
    ? myAffiliate
    : myAffiliate ?? affiliates[0];

  const myReferrals = useMemo(
    () =>
      affiliate
        ? referrals.filter((r) => r.affiliate_id === affiliate.id)
        : isAffiliateOnly
          ? []
          : referrals,
    [affiliate, referrals, isAffiliateOnly]
  );

  const myCommissions = useMemo(
    () =>
      affiliate
        ? commissions.filter((c) => c.affiliate_id === affiliate.id)
        : isAffiliateOnly
          ? []
          : commissions,
    [affiliate, commissions, isAffiliateOnly]
  );

  const link =
    typeof window !== "undefined" && affiliate
      ? `${window.location.origin}/r/${affiliate.code}`
      : affiliate
        ? `/r/${affiliate.code}`
        : "";

  const converted = myReferrals.filter((r) => r.status === "convertido").length;
  const commissionSum = myCommissions.reduce((s, c) => s + c.amount, 0);
  const patients = profiles.filter((p) => p.role === "patient");

  function copyLink() {
    if (!link) return;
    navigator.clipboard?.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function convertReferral(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedReferral || !affiliate) return;
    updateEntity("fertify_referrals", selectedReferral, {
      status: "convertido",
      referred_patient_id: patientId || patients[0]?.id,
      converted_at: new Date().toISOString(),
    });
    const amount = 500 + affiliate.commission_rate * 35;
    createEntity("fertify_commissions", {
      affiliate_id: affiliate.id,
      referral_id: selectedReferral,
      amount,
      status: "pendente",
    });
    setConvertOpen(false);
  }

  return (
    <div>
      <PageHeader
        title="Rede & Marketing"
        tabs={[
          { id: "visao", label: "Visão geral" },
          { id: "indicacoes", label: "Indicações" },
          { id: "comissoes", label: "Comissões" },
        ]}
        activeTab={tab}
        onTabChange={setTab}
      />

      {tab === "visao" && (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <KpiCard
              label="Indicações"
              value={myReferrals.length}
              icon={Network}
              trend={18}
            />
            <KpiCard
              label="Conversões"
              value={converted}
              icon={Users}
              trend={9}
              delay={0.05}
            />
            <KpiCard
              label="Comissões"
              value={formatCurrency(commissionSum)}
              icon={Wallet}
              delay={0.1}
            />
          </div>

          <div
            className="rounded-[16px] p-6 text-white"
            style={{
              background:
                "linear-gradient(135deg, #1A1A2E 0%, #111 55%, #18181B 100%)",
            }}
          >
            <p className="label-caps mb-2 !text-white/50">Link único</p>
            <h2 className="mb-2 font-satoshi text-2xl font-black">
              {affiliate ? `Código ${affiliate.code}` : "Sem afiliado"}
            </h2>
            <p className="mb-4 break-all text-sm text-white/70">{link || "—"}</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={copyLink} className="!bg-accent">
                <Copy className="h-4 w-4" />
                {copied ? "Copiado!" : "Copiar link"}
              </Button>
              {affiliate ? (
                <Button href={`/r/${affiliate.code}`} variant="outline" className="!border-white/40 !text-white hover:!bg-white hover:!text-ink">
                  <Link2 className="h-4 w-4" /> Abrir landing
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {tab === "indicacoes" && (
        <DataTable
          rows={myReferrals}
          empty="Nenhuma indicação ainda."
          columns={[
            {
              key: "email",
              header: "E-mail indicado",
              render: (r) => r.referred_email,
            },
            {
              key: "status",
              header: "Status",
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              key: "date",
              header: "Criado em",
              render: (r) => formatDate(r.created_at),
            },
            {
              key: "act",
              header: "",
              render: (r) =>
                r.status === "pendente" &&
                (session?.role === "admin" || session?.role === "affiliate") ? (
                  <button
                    type="button"
                    className="text-sm font-bold underline"
                    onClick={() => {
                      setSelectedReferral(r.id);
                      setPatientId(patients[0]?.id ?? "");
                      setConvertOpen(true);
                    }}
                  >
                    Converter
                  </button>
                ) : r.converted_at ? (
                  formatDate(r.converted_at)
                ) : null,
            },
          ]}
        />
      )}

      {tab === "comissoes" && (
        <DataTable
          rows={myCommissions}
          empty="Nenhuma comissão registrada."
          columns={[
            {
              key: "amount",
              header: "Valor",
              render: (r) => (
                <span className="font-bold">{formatCurrency(r.amount)}</span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              key: "date",
              header: "Criada em",
              render: (r) => formatDate(r.created_at),
            },
            {
              key: "act",
              header: "",
              render: (r) =>
                r.status === "pendente" && session?.role === "admin" ? (
                  <button
                    type="button"
                    className="text-sm font-bold underline"
                    onClick={() =>
                      updateEntity("fertify_commissions", r.id, {
                        status: "aprovada",
                      })
                    }
                  >
                    Aprovar
                  </button>
                ) : r.status === "aprovada" &&
                  (session?.role === "admin" || session?.role === "finance") ? (
                  <button
                    type="button"
                    className="text-sm font-bold underline"
                    onClick={() =>
                      updateEntity("fertify_commissions", r.id, {
                        status: "paga",
                        paid_at: new Date().toISOString(),
                      })
                    }
                  >
                    Marcar paga
                  </button>
                ) : null,
            },
          ]}
        />
      )}

      <Modal
        open={convertOpen}
        onClose={() => setConvertOpen(false)}
        title="Converter indicação"
      >
        <form onSubmit={convertReferral} className="flex flex-col gap-4">
          <Field
            label="Paciente convertida"
            as="select"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            options={patients.map((p) => ({
              value: p.id,
              label: p.full_name,
            }))}
          />
          <p className="text-xs text-muted">
            A comissão será calculada com a taxa do afiliado (
            {affiliate?.commission_rate ?? 0}%).
          </p>
          <Button type="submit">Confirmar conversão</Button>
        </form>
      </Modal>
    </div>
  );
}
