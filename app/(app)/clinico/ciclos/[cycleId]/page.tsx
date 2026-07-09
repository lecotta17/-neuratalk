"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { GripVertical, Plus, Upload } from "lucide-react";
import Button from "@/components/fertify/Button";
import DataTable from "@/components/fertify/DataTable";
import Field from "@/components/fertify/Field";
import Modal from "@/components/fertify/Modal";
import PageHeader from "@/components/fertify/PageHeader";
import StatusBadge from "@/components/fertify/StatusBadge";
import { createEntity, updateEntity } from "@/lib/data/store";
import { useEntities, useEntity } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";
import {
  formatDate,
  formatDateTime,
  PHASE_LABELS,
} from "@/lib/utils/format";
import type { CyclePhaseType, ExamType } from "@/lib/types/entities";

export default function CycleDetailPage() {
  const params = useParams<{ cycleId: string }>();
  const { session } = useSession();
  const cycle = useEntity("fertify_cycles", params.cycleId);
  const patient = useEntity("profiles", cycle?.patient_id);
  const allPhases = useEntities("fertify_phases");
  const phases = useMemo(
    () =>
      allPhases
        .filter((p) => p.cycle_id === params.cycleId)
        .sort((a, b) => a.order - b.order),
    [allPhases, params.cycleId]
  );
  const meds = useEntities("fertify_meds").filter(
    (m) => m.cycle_id === params.cycleId
  );
  const exams = useEntities("fertify_exams").filter(
    (e) => e.cycle_id === params.cycleId
  );
  const embryos = useEntities("fertify_embryos").filter(
    (e) => e.cycle_id === params.cycleId
  );
  const pregnancies = useEntities("fertify_pregnancies").filter(
    (p) => p.cycle_id === params.cycleId
  );
  const babies = useEntities("fertify_babies").filter((b) =>
    pregnancies.some((p) => p.id === b.pregnancy_id)
  );

  const [tab, setTab] = useState("fases");
  const [medOpen, setMedOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [embOpen, setEmbOpen] = useState(false);
  const [pregOpen, setPregOpen] = useState(false);

  const [medForm, setMedForm] = useState({
    name: "",
    dosage: "",
    scheduled_at: "",
  });
  const [examForm, setExamForm] = useState({
    title: "",
    type: "sangue" as ExamType,
    scheduled_at: "",
    file_name: "",
  });
  const [embForm, setEmbForm] = useState({
    label: "",
    day: "5",
    grade: "",
    fertilization_outcome: "fertilizado" as
      | "fertilizado"
      | "nao_fertilizado"
      | "em_avaliacao",
    status: "cultivo" as
      | "cultivo"
      | "transferido"
      | "congelado"
      | "descartado",
  });
  const [pregForm, setPregForm] = useState<{
    status: "em_acompanhamento" | "confirmada" | "negativa" | "perda";
    beta_value: string;
    baby_name: string;
  }>({
    status: "em_acompanhamento",
    beta_value: "",
    baby_name: "",
  });

  if (!cycle || !patient) {
    return <div className="text-muted">Ciclo não encontrado.</div>;
  }

  if (
    session?.role === "patient" &&
    session.profileId !== cycle.patient_id
  ) {
    return <div className="text-muted">Acesso restrito.</div>;
  }

  const canEdit =
    session?.role === "admin" ||
    session?.role === "professional" ||
    session?.role === "nurse";

  function onDragEnd(result: DropResult) {
    if (!result.destination || !canEdit) return;
    const items = [...phases];
    const [removed] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, removed);
    items.forEach((phase, index) => {
      updateEntity("fertify_phases", phase.id, { order: index + 1 });
    });
  }

  function advancePhase(id: string) {
    const phase = phases.find((p) => p.id === id);
    if (!phase) return;
    updateEntity("fertify_phases", id, {
      status: "concluida",
      ended_at: new Date().toISOString(),
    });
    const next = phases.find((p) => p.order === phase.order + 1);
    if (next) {
      updateEntity("fertify_phases", next.id, {
        status: "em_andamento",
        started_at: new Date().toISOString(),
      });
    }
  }

  return (
    <div>
      <PageHeader
        title={`Ciclo · ${patient.full_name}`}
        tabs={[
          { id: "fases", label: "Fases" },
          { id: "meds", label: "Medicações" },
          { id: "exams", label: "Exames" },
          { id: "embryos", label: "Embriões" },
          { id: "outcome", label: "Desfecho" },
        ]}
        activeTab={tab}
        onTabChange={setTab}
        action={<StatusBadge status={cycle.status} />}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="card-surface p-4">
          <p className="label-caps mb-1">Protocolo</p>
          <p className="font-bold">{cycle.protocol ?? "—"}</p>
        </div>
        <div className="card-surface p-4">
          <p className="label-caps mb-1">Início</p>
          <p className="font-bold">{formatDate(cycle.started_at)}</p>
        </div>
        <div className="card-surface p-4">
          <p className="label-caps mb-1">Fase atual</p>
          <p className="font-bold">
            {PHASE_LABELS[
              phases.find((p) => p.status === "em_andamento")?.type ?? ""
            ] ?? "—"}
          </p>
        </div>
      </div>

      {tab === "fases" && (
        <div>
          <p className="mb-3 text-sm text-muted">
            Arraste para reordenar as fases do ciclo.
          </p>
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="phases">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="flex flex-col gap-2"
                >
                  {phases.map((phase, index) => (
                    <Draggable
                      key={phase.id}
                      draggableId={phase.id}
                      index={index}
                      isDragDisabled={!canEdit}
                    >
                      {(drag) => (
                        <div
                          ref={drag.innerRef}
                          {...drag.draggableProps}
                          className="card-surface flex items-center gap-3 p-4"
                        >
                          <button
                            type="button"
                            className="text-muted"
                            {...drag.dragHandleProps}
                          >
                            <GripVertical className="h-4 w-4" />
                          </button>
                          <div className="flex-1">
                            <div className="font-bold">
                              {PHASE_LABELS[phase.type as CyclePhaseType]}
                            </div>
                            <div className="text-xs text-muted">
                              Ordem {phase.order}
                              {phase.started_at
                                ? ` · ${formatDate(phase.started_at)}`
                                : ""}
                            </div>
                          </div>
                          <StatusBadge status={phase.status} />
                          {canEdit && phase.status === "em_andamento" ? (
                            <Button
                              variant="outline"
                              className="!h-9 !px-3"
                              onClick={() => advancePhase(phase.id)}
                            >
                              Concluir
                            </Button>
                          ) : null}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      )}

      {tab === "meds" && (
        <div>
          {canEdit ? (
            <div className="mb-4 flex justify-end">
              <Button onClick={() => setMedOpen(true)}>
                <Plus className="h-4 w-4" /> Nova medicação
              </Button>
            </div>
          ) : null}
          <DataTable
            rows={meds}
            empty="Nenhuma medicação registrada."
            columns={[
              {
                key: "name",
                header: "Medicamento",
                render: (r) => (
                  <div>
                    <div className="font-bold">{r.name}</div>
                    <div className="text-xs text-muted">{r.dosage}</div>
                  </div>
                ),
              },
              {
                key: "when",
                header: "Horário",
                render: (r) => formatDateTime(r.scheduled_at),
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
                  canEdit && r.status === "pendente" ? (
                    <button
                      type="button"
                      className="text-sm font-bold underline"
                      onClick={() =>
                        updateEntity("fertify_meds", r.id, {
                          status: "aplicada",
                          taken_at: new Date().toISOString(),
                          administered_by: session?.profileId,
                        })
                      }
                    >
                      Marcar aplicada
                    </button>
                  ) : null,
              },
            ]}
          />
        </div>
      )}

      {tab === "exams" && (
        <div>
          {canEdit ? (
            <div className="mb-4 flex justify-end">
              <Button onClick={() => setExamOpen(true)}>
                <Plus className="h-4 w-4" /> Novo exame
              </Button>
            </div>
          ) : null}
          <DataTable
            rows={exams}
            empty="Nenhum exame registrado."
            columns={[
              {
                key: "title",
                header: "Exame",
                render: (r) => (
                  <div>
                    <div className="font-bold">{r.title}</div>
                    <div className="text-xs text-muted capitalize">
                      {r.type.replace("_", "-")}
                    </div>
                  </div>
                ),
              },
              {
                key: "when",
                header: "Data",
                render: (r) => formatDateTime(r.scheduled_at),
              },
              {
                key: "result",
                header: "Resultado",
                render: (r) => r.result_value ?? "—",
              },
              {
                key: "file",
                header: "Arquivo",
                render: (r) =>
                  r.file_name ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium">
                      <Upload className="h-3.5 w-3.5" /> {r.file_name}
                    </span>
                  ) : (
                    "—"
                  ),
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

      {tab === "embryos" && (
        <div>
          {canEdit ? (
            <div className="mb-4 flex justify-end">
              <Button onClick={() => setEmbOpen(true)}>
                <Plus className="h-4 w-4" /> Registrar embrião
              </Button>
            </div>
          ) : null}
          <DataTable
            rows={embryos}
            empty="Nenhum embrião registrado."
            columns={[
              {
                key: "label",
                header: "ID",
                render: (r) => <span className="font-bold">{r.label}</span>,
              },
              {
                key: "day",
                header: "Dia",
                render: (r) => `D${r.day}`,
              },
              {
                key: "grade",
                header: "Grau",
                render: (r) => r.grade ?? "—",
              },
              {
                key: "fert",
                header: "Fertilização",
                render: (r) => (
                  <StatusBadge status={r.fertilization_outcome} />
                ),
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

      {tab === "outcome" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold">Gravidez</h3>
              {canEdit ? (
                <Button
                  variant="outline"
                  className="!h-9"
                  onClick={() => setPregOpen(true)}
                >
                  Registrar
                </Button>
              ) : null}
            </div>
            {pregnancies.length === 0 ? (
              <p className="text-sm text-muted">Sem registro ainda.</p>
            ) : (
              pregnancies.map((p) => (
                <div key={p.id} className="mb-3 border-b border-card-border pb-3 last:border-0">
                  <StatusBadge status={p.status} />
                  <p className="mt-2 text-sm">
                    Beta: {p.beta_value ?? "—"}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDate(p.confirmed_at ?? p.created_at)}
                  </p>
                </div>
              ))
            )}
          </div>
          <div className="card-surface p-5">
            <h3 className="mb-4 font-bold">Bebês</h3>
            {babies.length === 0 ? (
              <p className="text-sm text-muted">
                Nenhum nascimento registrado.
              </p>
            ) : (
              babies.map((b) => (
                <div key={b.id} className="mb-3">
                  <p className="font-bold">{b.name ?? "Bebê"}</p>
                  <p className="text-sm text-muted">
                    {formatDate(b.birth_date)} · {b.weight_g ?? "—"} g
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <Modal open={medOpen} onClose={() => setMedOpen(false)} title="Nova medicação">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            createEntity("fertify_meds", {
              cycle_id: cycle.id,
              patient_id: cycle.patient_id,
              name: medForm.name,
              dosage: medForm.dosage,
              scheduled_at: new Date(medForm.scheduled_at).toISOString(),
              status: "pendente",
            });
            setMedOpen(false);
            setMedForm({ name: "", dosage: "", scheduled_at: "" });
          }}
        >
          <Field
            label="Medicamento"
            required
            value={medForm.name}
            onChange={(e) => setMedForm({ ...medForm, name: e.target.value })}
          />
          <Field
            label="Dosagem"
            required
            value={medForm.dosage}
            onChange={(e) => setMedForm({ ...medForm, dosage: e.target.value })}
          />
          <Field
            label="Data e hora"
            type="datetime-local"
            required
            value={medForm.scheduled_at}
            onChange={(e) =>
              setMedForm({ ...medForm, scheduled_at: e.target.value })
            }
          />
          <Button type="submit">Salvar</Button>
        </form>
      </Modal>

      <Modal open={examOpen} onClose={() => setExamOpen(false)} title="Novo exame">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            createEntity("fertify_exams", {
              cycle_id: cycle.id,
              patient_id: cycle.patient_id,
              title: examForm.title,
              type: examForm.type,
              scheduled_at: new Date(examForm.scheduled_at).toISOString(),
              status: examForm.file_name ? "realizado" : "agendado",
              file_name: examForm.file_name || undefined,
              result_value: examForm.file_name
                ? "Arquivo anexado (mock)"
                : undefined,
            });
            setExamOpen(false);
            setExamForm({
              title: "",
              type: "sangue",
              scheduled_at: "",
              file_name: "",
            });
          }}
        >
          <Field
            label="Título"
            required
            value={examForm.title}
            onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
          />
          <Field
            label="Tipo"
            as="select"
            value={examForm.type}
            onChange={(e) =>
              setExamForm({
                ...examForm,
                type: e.target.value as ExamType,
              })
            }
            options={[
              { value: "sangue", label: "Sangue" },
              { value: "ultrassom", label: "Ultrassom" },
              { value: "beta_hcg", label: "Beta-hCG" },
              { value: "outro", label: "Outro" },
            ]}
          />
          <Field
            label="Data e hora"
            type="datetime-local"
            required
            value={examForm.scheduled_at}
            onChange={(e) =>
              setExamForm({ ...examForm, scheduled_at: e.target.value })
            }
          />
          <label className="flex flex-col gap-1.5">
            <span className="label-caps">Upload de resultado (mock)</span>
            <input
              type="file"
              className="text-sm"
              onChange={(e) =>
                setExamForm({
                  ...examForm,
                  file_name: e.target.files?.[0]?.name ?? "",
                })
              }
            />
            {examForm.file_name ? (
              <span className="text-xs text-muted">
                Arquivo: {examForm.file_name}
              </span>
            ) : null}
          </label>
          <Button type="submit">Salvar exame</Button>
        </form>
      </Modal>

      <Modal open={embOpen} onClose={() => setEmbOpen(false)} title="Registrar embrião">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            createEntity("fertify_embryos", {
              cycle_id: cycle.id,
              label: embForm.label,
              day: Number(embForm.day),
              grade: embForm.grade || undefined,
              fertilization_outcome: embForm.fertilization_outcome,
              status: embForm.status,
            });
            setEmbOpen(false);
          }}
        >
          <Field
            label="Identificador"
            required
            value={embForm.label}
            onChange={(e) => setEmbForm({ ...embForm, label: e.target.value })}
            placeholder="E1"
          />
          <Field
            label="Dia"
            type="number"
            required
            value={embForm.day}
            onChange={(e) => setEmbForm({ ...embForm, day: e.target.value })}
          />
          <Field
            label="Grau"
            value={embForm.grade}
            onChange={(e) => setEmbForm({ ...embForm, grade: e.target.value })}
            placeholder="4AA"
          />
          <Button type="submit">Salvar</Button>
        </form>
      </Modal>

      <Modal
        open={pregOpen}
        onClose={() => setPregOpen(false)}
        title="Registrar desfecho"
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const preg = createEntity("fertify_pregnancies", {
              cycle_id: cycle.id,
              patient_id: cycle.patient_id,
              status: pregForm.status,
              beta_value: pregForm.beta_value || undefined,
              confirmed_at:
                pregForm.status === "confirmada"
                  ? new Date().toISOString()
                  : undefined,
            });
            if (pregForm.baby_name) {
              createEntity("fertify_babies", {
                pregnancy_id: preg.id,
                patient_id: cycle.patient_id,
                name: pregForm.baby_name,
                birth_date: new Date().toISOString(),
                gender: "nao_informado",
              });
            }
            setPregOpen(false);
          }}
        >
          <Field
            label="Status"
            as="select"
            value={pregForm.status}
            onChange={(e) =>
              setPregForm({
                ...pregForm,
                status: e.target.value as typeof pregForm.status,
              })
            }
            options={[
              { value: "em_acompanhamento", label: "Em acompanhamento" },
              { value: "confirmada", label: "Confirmada" },
              { value: "negativa", label: "Negativa" },
              { value: "perda", label: "Perda" },
            ]}
          />
          <Field
            label="Valor beta-hCG"
            value={pregForm.beta_value}
            onChange={(e) =>
              setPregForm({ ...pregForm, beta_value: e.target.value })
            }
          />
          <Field
            label="Nome do bebê (opcional)"
            value={pregForm.baby_name}
            onChange={(e) =>
              setPregForm({ ...pregForm, baby_name: e.target.value })
            }
          />
          <Button type="submit">Salvar desfecho</Button>
        </form>
      </Modal>
    </div>
  );
}
