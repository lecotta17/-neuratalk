"use client";

import { useMemo, useState } from "react";
import { Download, Plus } from "lucide-react";
import Button from "@/components/fertify/Button";
import DataTable from "@/components/fertify/DataTable";
import Field from "@/components/fertify/Field";
import KpiCard from "@/components/fertify/KpiCard";
import LimeChart from "@/components/fertify/LimeChart";
import Modal from "@/components/fertify/Modal";
import PageHeader from "@/components/fertify/PageHeader";
import StatusBadge from "@/components/fertify/StatusBadge";
import { createEntity, updateEntity } from "@/lib/data/store";
import { useEntities } from "@/lib/hooks/useEntities";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";

export default function FinanceiroPage() {
  const payments = useEntities("fertify_payments");
  const contracts = useEntities("fertify_contracts");
  const profiles = useEntities("profiles");
  const [tab, setTab] = useState("tesouraria");
  const [payOpen, setPayOpen] = useState(false);
  const [contractOpen, setContractOpen] = useState(false);
  const [form, setForm] = useState({
    description: "",
    amount: "",
    type: "entrada" as "entrada" | "saida",
    category: "tesouraria" as "tesouraria" | "cobranca" | "comissao" | "outro",
    method: "PIX",
  });
  const [contractForm, setContractForm] = useState({
    title: "",
    type: "tratamento" as "tratamento" | "financeiro" | "juridico" | "outro",
    amount: "",
    patient_id: "",
  });

  const income = payments
    .filter((p) => p.type === "entrada" && p.status === "pago")
    .reduce((s, p) => s + p.amount, 0);
  const expense = payments
    .filter((p) => p.type === "saida" && p.status === "pago")
    .reduce((s, p) => s + p.amount, 0);
  const pending = payments
    .filter((p) => p.status === "pendente" && p.type === "entrada")
    .reduce((s, p) => s + p.amount, 0);

  const chartData = useMemo(
    () => [
      { name: "Entradas", value: income },
      { name: "Saídas", value: expense },
      { name: "A receber", value: pending },
    ],
    [income, expense, pending]
  );

  const patients = profiles.filter((p) => p.role === "patient");

  function addPayment(e: React.FormEvent) {
    e.preventDefault();
    createEntity("fertify_payments", {
      description: form.description,
      amount: Number(form.amount) || 0,
      type: form.type,
      category: form.category,
      status: "pago",
      paid_at: new Date().toISOString(),
      method: form.method,
    });
    setPayOpen(false);
    setForm({
      description: "",
      amount: "",
      type: "entrada",
      category: "tesouraria",
      method: "PIX",
    });
  }

  function addContract(e: React.FormEvent) {
    e.preventDefault();
    createEntity("fertify_contracts", {
      title: contractForm.title,
      type: contractForm.type,
      amount: Number(contractForm.amount) || undefined,
      patient_id: contractForm.patient_id || undefined,
      status: "ativo",
      signed_at: new Date().toISOString(),
      file_name: `${contractForm.title.toLowerCase().replace(/\s+/g, "_")}.pdf`,
    });
    setContractOpen(false);
  }

  function exportReport() {
    const lines = [
      "tipo,descricao,valor,status,categoria,pago_em",
      ...payments.map(
        (p) =>
          `${p.type},${JSON.stringify(p.description)},${p.amount},${p.status},${p.category},${p.paid_at ?? ""}`
      ),
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fertify-financeiro-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="Financeiro"
        tabs={[
          { id: "tesouraria", label: "Tesouraria" },
          { id: "cobrancas", label: "Cobranças" },
          { id: "contratos", label: "Contratos" },
          { id: "relatorios", label: "Relatórios" },
        ]}
        activeTab={tab}
        onTabChange={setTab}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportReport}>
              <Download className="h-4 w-4" /> Exportar
            </Button>
            <Button onClick={() => setPayOpen(true)}>
              <Plus className="h-4 w-4" /> Lançamento
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Entradas"
          value={formatCurrency(income)}
          icon={ArrowDownLeft}
          trend={12}
        />
        <KpiCard
          label="Saídas"
          value={formatCurrency(expense)}
          icon={ArrowUpRight}
          trend={-4}
          delay={0.05}
        />
        <KpiCard
          label="A receber"
          value={formatCurrency(pending)}
          icon={Wallet}
          delay={0.1}
        />
      </div>

      {tab === "tesouraria" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <DataTable
            rows={payments.filter((p) => p.category === "tesouraria" || p.type === "saida")}
            empty="Nenhum lançamento de tesouraria."
            columns={[
              {
                key: "desc",
                header: "Descrição",
                render: (r) => (
                  <div>
                    <div className="font-bold">{r.description}</div>
                    <div className="text-xs text-muted capitalize">
                      {r.category} · {r.method ?? "—"}
                    </div>
                  </div>
                ),
              },
              {
                key: "amount",
                header: "Valor",
                render: (r) => (
                  <span
                    className={`font-bold ${r.type === "saida" ? "text-red-600" : ""}`}
                  >
                    {r.type === "saida" ? "-" : "+"}
                    {formatCurrency(r.amount)}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (r) => <StatusBadge status={r.status} />,
              },
              {
                key: "date",
                header: "Data",
                render: (r) => formatDate(r.paid_at ?? r.created_at),
              },
            ]}
          />
          <div className="card-surface p-5">
            <p className="label-caps mb-4">Resumo</p>
            <LimeChart data={chartData} type="bar" height={220} />
          </div>
        </div>
      )}

      {tab === "cobrancas" && (
        <DataTable
          rows={payments.filter((p) => p.category === "cobranca")}
          empty="Nenhuma cobrança."
          columns={[
            {
              key: "desc",
              header: "Cobrança",
              render: (r) => (
                <div>
                  <div className="font-bold">{r.description}</div>
                  <div className="text-xs text-muted">
                    {profiles.find((p) => p.id === r.patient_id)?.full_name ??
                      "—"}
                  </div>
                </div>
              ),
            },
            {
              key: "amount",
              header: "Valor",
              render: (r) => formatCurrency(r.amount),
            },
            {
              key: "status",
              header: "Status",
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              key: "act",
              header: "",
              render: (r) =>
                r.status === "pendente" ? (
                  <button
                    type="button"
                    className="text-sm font-bold underline"
                    onClick={() =>
                      updateEntity("fertify_payments", r.id, {
                        status: "pago",
                        paid_at: new Date().toISOString(),
                      })
                    }
                  >
                    Registrar pagamento
                  </button>
                ) : (
                  formatDate(r.paid_at)
                ),
            },
          ]}
        />
      )}

      {tab === "contratos" && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button onClick={() => setContractOpen(true)}>
              <Plus className="h-4 w-4" /> Novo contrato
            </Button>
          </div>
          <DataTable
            rows={contracts}
            empty="Nenhum contrato."
            columns={[
              {
                key: "title",
                header: "Contrato",
                render: (r) => (
                  <div>
                    <div className="font-bold">{r.title}</div>
                    <div className="text-xs text-muted">
                      {r.file_name ?? "Sem arquivo"}
                    </div>
                  </div>
                ),
              },
              {
                key: "type",
                header: "Tipo",
                render: (r) => (
                  <span className="capitalize">{r.type}</span>
                ),
              },
              {
                key: "amount",
                header: "Valor",
                render: (r) =>
                  r.amount != null ? formatCurrency(r.amount) : "—",
              },
              {
                key: "status",
                header: "Status",
                render: (r) => <StatusBadge status={r.status} />,
              },
            ]}
          />
        </div>
      )}

      {tab === "relatorios" && (
        <div className="card-surface p-6">
          <h3 className="mb-2 font-satoshi text-xl font-bold">
            Exportar relatório financeiro
          </h3>
          <p className="mb-5 max-w-xl text-sm text-muted">
            Gera um CSV com todos os lançamentos (entradas, saídas, cobranças e
            comissões) para análise externa.
          </p>
          <div className="mb-6">
            <LimeChart data={chartData} type="area" />
          </div>
          <Button onClick={exportReport}>
            <Download className="h-4 w-4" /> Baixar CSV
          </Button>
        </div>
      )}

      <Modal open={payOpen} onClose={() => setPayOpen(false)} title="Novo lançamento">
        <form onSubmit={addPayment} className="flex flex-col gap-4">
          <Field
            label="Descrição"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Field
            label="Valor"
            type="number"
            required
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
          <Field
            label="Tipo"
            as="select"
            value={form.type}
            onChange={(e) =>
              setForm({
                ...form,
                type: e.target.value as "entrada" | "saida",
              })
            }
            options={[
              { value: "entrada", label: "Entrada" },
              { value: "saida", label: "Saída" },
            ]}
          />
          <Field
            label="Categoria"
            as="select"
            value={form.category}
            onChange={(e) =>
              setForm({
                ...form,
                category: e.target.value as typeof form.category,
              })
            }
            options={[
              { value: "tesouraria", label: "Tesouraria" },
              { value: "cobranca", label: "Cobrança" },
              { value: "comissao", label: "Comissão" },
              { value: "outro", label: "Outro" },
            ]}
          />
          <Field
            label="Método"
            value={form.method}
            onChange={(e) => setForm({ ...form, method: e.target.value })}
          />
          <Button type="submit">Salvar</Button>
        </form>
      </Modal>

      <Modal
        open={contractOpen}
        onClose={() => setContractOpen(false)}
        title="Novo contrato"
      >
        <form onSubmit={addContract} className="flex flex-col gap-4">
          <Field
            label="Título"
            required
            value={contractForm.title}
            onChange={(e) =>
              setContractForm({ ...contractForm, title: e.target.value })
            }
          />
          <Field
            label="Tipo"
            as="select"
            value={contractForm.type}
            onChange={(e) =>
              setContractForm({
                ...contractForm,
                type: e.target.value as typeof contractForm.type,
              })
            }
            options={[
              { value: "tratamento", label: "Tratamento" },
              { value: "financeiro", label: "Financeiro" },
              { value: "juridico", label: "Jurídico" },
              { value: "outro", label: "Outro" },
            ]}
          />
          <Field
            label="Paciente (opcional)"
            as="select"
            value={contractForm.patient_id}
            onChange={(e) =>
              setContractForm({ ...contractForm, patient_id: e.target.value })
            }
            options={[
              { value: "", label: "— Nenhum —" },
              ...patients.map((p) => ({
                value: p.id,
                label: p.full_name,
              })),
            ]}
          />
          <Field
            label="Valor"
            type="number"
            value={contractForm.amount}
            onChange={(e) =>
              setContractForm({ ...contractForm, amount: e.target.value })
            }
          />
          <Button type="submit">Salvar contrato</Button>
        </form>
      </Modal>
    </div>
  );
}
