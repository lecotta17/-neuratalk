"use client";

import { useParams, useRouter } from "next/navigation";
import Button from "@/components/fertify/Button";
import PageHeader from "@/components/fertify/PageHeader";
import StatusBadge from "@/components/fertify/StatusBadge";
import { createEntity } from "@/lib/data/store";
import { useEntities, useEntity } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";
import { formatDate } from "@/lib/utils/format";

export default function PatientDetailPage() {
  const params = useParams<{ patientId: string }>();
  const router = useRouter();
  const { session } = useSession();
  const patient = useEntity("profiles", params.patientId);
  const cycles = useEntities("fertify_cycles").filter(
    (c) => c.patient_id === params.patientId
  );
  const doctors = useEntities("profiles").filter(
    (p) => p.role === "professional"
  );

  if (!patient) {
    return <div className="text-muted">Paciente não encontrada.</div>;
  }

  if (
    session?.role === "patient" &&
    session.profileId !== patient.id
  ) {
    return <div className="text-muted">Acesso restrito ao seu prontuário.</div>;
  }

  function startCycle() {
    const active = cycles.find((c) => c.status === "ativo");
    if (active) {
      router.push(`/clinico/ciclos/${active.id}`);
      return;
    }
    const cycle = createEntity("fertify_cycles", {
      patient_id: patient!.id,
      professional_id: doctors[0]?.id ?? "prof_doctor",
      status: "ativo",
      started_at: new Date().toISOString(),
      protocol: "Antagonista",
    });
    (
      [
        "estimulo",
        "puncao",
        "fertilizacao",
        "cultivo",
        "transferencia",
        "beta",
      ] as const
    ).forEach((type, i) => {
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
        title={patient.full_name}
        action={
          session?.role !== "patient" ? (
            <Button onClick={startCycle}>Abrir / criar ciclo</Button>
          ) : (
            <Button
              variant="dark"
              onClick={() => {
                const active = cycles.find((c) => c.status === "ativo");
                if (active) router.push(`/clinico/ciclos/${active.id}`);
              }}
            >
              Ver meu ciclo
            </Button>
          )
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="card-surface p-5">
          <p className="label-caps mb-2">Contato</p>
          <p className="text-sm font-medium">{patient.email}</p>
          <p className="text-sm text-muted">{patient.phone ?? "—"}</p>
        </div>
        <div className="card-surface p-5">
          <p className="label-caps mb-2">Nascimento</p>
          <p className="text-sm font-medium">
            {patient.birth_date
              ? formatDate(patient.birth_date)
              : "Não informado"}
          </p>
        </div>
        <div className="card-surface p-5">
          <p className="label-caps mb-2">Documento</p>
          <p className="text-sm font-medium">{patient.document ?? "—"}</p>
        </div>
      </div>

      <h3 className="mb-3 font-satoshi text-lg font-bold">Ciclos</h3>
      <div className="flex flex-col gap-3">
        {cycles.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-muted">
            Nenhum ciclo ainda.
          </div>
        ) : (
          cycles.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => router.push(`/clinico/ciclos/${c.id}`)}
              className="card-surface flex items-center justify-between p-4 text-left transition hover:scale-[1.01]"
            >
              <div>
                <div className="font-bold">{c.protocol ?? "Ciclo FIV"}</div>
                <div className="text-xs text-muted">
                  Início {formatDate(c.started_at)}
                </div>
              </div>
              <StatusBadge status={c.status} />
            </button>
          ))
        )}
      </div>
    </div>
  );
}
