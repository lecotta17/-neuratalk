"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import Button from "@/components/fertify/Button";
import DataTable from "@/components/fertify/DataTable";
import Field from "@/components/fertify/Field";
import Modal from "@/components/fertify/Modal";
import PageHeader from "@/components/fertify/PageHeader";
import StatusBadge from "@/components/fertify/StatusBadge";
import { createEntity } from "@/lib/data/store";
import { useEntities } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";
import { formatDate } from "@/lib/utils/format";
import type { Profile } from "@/lib/types/entities";

export default function ClinicoPage() {
  const { session } = useSession();
  const router = useRouter();
  const profiles = useEntities("profiles");
  const cycles = useEntities("fertify_cycles");
  const [tab, setTab] = useState("pacientes");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    birth_date: "",
    notes: "",
  });

  const isPatient = session?.role === "patient";
  const patients = useMemo(() => {
    const all = profiles.filter((p) => p.role === "patient");
    if (isPatient) return all.filter((p) => p.id === session?.profileId);
    return all;
  }, [profiles, isPatient, session?.profileId]);

  const doctors = profiles.filter((p) => p.role === "professional");

  function createPatient(e: React.FormEvent) {
    e.preventDefault();
    const patient = createEntity("profiles", {
      ...form,
      role: "patient",
      clinic_id: "clinic_1",
      active: true,
    });
    setOpen(false);
    setForm({
      full_name: "",
      email: "",
      phone: "",
      birth_date: "",
      notes: "",
    });
    router.push(`/clinico/${patient.id}`);
  }

  function openCycle(patient: Profile) {
    const existing = cycles.find(
      (c) => c.patient_id === patient.id && c.status === "ativo"
    );
    if (existing) {
      router.push(`/clinico/ciclos/${existing.id}`);
      return;
    }
    const doctorId = doctors[0]?.id ?? session?.profileId ?? "prof_doctor";
    const cycle = createEntity("fertify_cycles", {
      patient_id: patient.id,
      professional_id: doctorId,
      status: "ativo",
      started_at: new Date().toISOString(),
      protocol: "Antagonista",
      notes: "Ciclo criado pela clínica",
    });
    const phaseTypes = [
      "estimulo",
      "puncao",
      "fertilizacao",
      "cultivo",
      "transferencia",
      "beta",
    ] as const;
    phaseTypes.forEach((type, i) => {
      createEntity("fertify_phases", {
        cycle_id: cycle.id,
        type,
        order: i + 1,
        status: i === 0 ? "em_andamento" : "pendente",
        started_at: i === 0 ? new Date().toISOString() : undefined,
      });
    });
    router.push(`/clinico/ciclos/${cycle.id}`);
  }

  return (
    <div>
      <PageHeader
        title="Clínico–FIV"
        tabs={[
          { id: "pacientes", label: "Pacientes" },
          { id: "ciclos", label: "Ciclos" },
        ]}
        activeTab={tab}
        onTabChange={setTab}
        action={
          !isPatient && tab === "pacientes" ? (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> Nova paciente
            </Button>
          ) : null
        }
      />

      {tab === "pacientes" ? (
        <DataTable
          rows={patients}
          empty="Nenhuma paciente cadastrada."
          onRowClick={(row) => router.push(`/clinico/${row.id}`)}
          columns={[
            {
              key: "name",
              header: "Paciente",
              render: (r) => (
                <div>
                  <div className="font-bold">{r.full_name}</div>
                  <div className="text-xs text-muted">{r.email}</div>
                </div>
              ),
            },
            {
              key: "phone",
              header: "Telefone",
              render: (r) => r.phone ?? "—",
            },
            {
              key: "cycle",
              header: "Ciclo",
              render: (r) => {
                const c = cycles.find(
                  (x) => x.patient_id === r.id && x.status === "ativo"
                );
                return c ? (
                  <StatusBadge status={c.status} />
                ) : (
                  <span className="text-muted">Sem ciclo</span>
                );
              },
            },
            {
              key: "created",
              header: "Cadastro",
              render: (r) => formatDate(r.created_at),
            },
            {
              key: "actions",
              header: "",
              render: (r) =>
                !isPatient ? (
                  <button
                    type="button"
                    className="text-sm font-bold text-ink underline-offset-2 hover:underline"
                    onClick={(e) => {
                      e.stopPropagation();
                      openCycle(r);
                    }}
                  >
                    Abrir ciclo
                  </button>
                ) : (
                  <span className="text-sm font-medium text-muted">Ver</span>
                ),
            },
          ]}
        />
      ) : (
        <DataTable
          rows={
            isPatient
              ? cycles.filter((c) => c.patient_id === session?.profileId)
              : cycles
          }
          empty="Nenhum ciclo encontrado."
          onRowClick={(row) => router.push(`/clinico/ciclos/${row.id}`)}
          columns={[
            {
              key: "patient",
              header: "Paciente",
              render: (r) =>
                profiles.find((p) => p.id === r.patient_id)?.full_name ?? "—",
            },
            {
              key: "protocol",
              header: "Protocolo",
              render: (r) => r.protocol ?? "—",
            },
            {
              key: "status",
              header: "Status",
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              key: "start",
              header: "Início",
              render: (r) => formatDate(r.started_at),
            },
          ]}
        />
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Nova paciente">
        <form onSubmit={createPatient} className="flex flex-col gap-4">
          <Field
            label="Nome completo"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
          <Field
            label="E-mail"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Field
            label="Telefone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Field
            label="Data de nascimento"
            type="date"
            value={form.birth_date}
            onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
          />
          <Field
            label="Observações"
            as="textarea"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <Button type="submit" className="w-full">
            Criar paciente
          </Button>
        </form>
      </Modal>
    </div>
  );
}
