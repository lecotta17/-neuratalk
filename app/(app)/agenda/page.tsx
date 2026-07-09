"use client";

import { useMemo, useState } from "react";
import { Send } from "lucide-react";
import Button from "@/components/fertify/Button";
import Field from "@/components/fertify/Field";
import Modal from "@/components/fertify/Modal";
import PageHeader from "@/components/fertify/PageHeader";
import StatusBadge from "@/components/fertify/StatusBadge";
import { mockAssistantReply } from "@/lib/ai/assistant";
import { createEntity, updateEntity } from "@/lib/data/store";
import { useEntities } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";
import { formatDateTime, formatTime, WEEKDAYS } from "@/lib/utils/format";

export default function AgendaPage() {
  const { session } = useSession();
  const consultations = useEntities("consultations");
  const profiles = useEntities("profiles");
  const availability = useEntities("fertify_availability");
  const [tab, setTab] = useState("calendario");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bookOpen, setBookOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [form, setForm] = useState({
    patient_id: "",
    professional_id: "prof_doctor",
    starts_at: "",
    type: "Consulta",
  });

  const isPatient = session?.role === "patient";
  const visible = useMemo(() => {
    const list = isPatient
      ? consultations.filter((c) => c.patient_id === session?.profileId)
      : consultations;
    return [...list].sort(
      (a, b) => +new Date(a.starts_at) - +new Date(b.starts_at)
    );
  }, [consultations, isPatient, session?.profileId]);

  const selected = visible.find((c) => c.id === selectedId) ?? visible[0];
  const patients = profiles.filter((p) => p.role === "patient");
  const doctors = profiles.filter((p) => p.role === "professional");

  const days = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, []);

  function book(e: React.FormEvent) {
    e.preventDefault();
    const start = new Date(form.starts_at);
    const end = new Date(start);
    end.setMinutes(end.getMinutes() + 30);
    const created = createEntity("consultations", {
      patient_id: isPatient
        ? session!.profileId
        : form.patient_id || patients[0]?.id,
      professional_id: form.professional_id,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      status: "agendada",
      type: form.type,
      chat_log: [],
    });
    setBookOpen(false);
    setSelectedId(created.id);
  }

  function sendChat() {
    if (!selected || !chatInput.trim()) return;
    const userMsg = {
      at: new Date().toISOString(),
      author: session?.fullName ?? "Você",
      message: chatInput.trim(),
    };
    const botMsg = {
      at: new Date().toISOString(),
      author: "Assistente fertify",
      message: mockAssistantReply(chatInput),
    };
    updateEntity("consultations", selected.id, {
      chat_log: [...(selected.chat_log ?? []), userMsg, botMsg],
    });
    setChatInput("");
  }

  return (
    <div>
      <PageHeader
        title="Agenda & Atendimento"
        tabs={[
          { id: "calendario", label: "Calendário" },
          { id: "disponibilidade", label: "Disponibilidade" },
          { id: "chat", label: "Assistente AI" },
        ]}
        activeTab={tab}
        onTabChange={setTab}
        action={
          <Button onClick={() => setBookOpen(true)}>Agendar consulta</Button>
        }
      />

      {tab === "calendario" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <div className="card-surface p-4">
            <div className="mb-4 grid grid-cols-7 gap-2">
              {days.map((day) => {
                const key = day.toDateString();
                const count = visible.filter(
                  (c) => new Date(c.starts_at).toDateString() === key
                ).length;
                const isToday =
                  day.toDateString() === new Date().toDateString();
                return (
                  <div
                    key={key}
                    className={`rounded-2xl p-3 text-center ${
                      isToday ? "bg-accent text-accent-ink" : "bg-bg"
                    }`}
                  >
                    <div className="text-[11px] font-medium uppercase">
                      {day.toLocaleDateString("pt-BR", { weekday: "short" })}
                    </div>
                    <div className="font-satoshi text-xl font-bold">
                      {day.getDate()}
                    </div>
                    <div className="text-[11px] opacity-70">
                      {count} consulta{count === 1 ? "" : "s"}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-col gap-2">
              {visible.map((c) => {
                const patient = profiles.find((p) => p.id === c.patient_id);
                const active = selected?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-card-border bg-card hover:scale-[1.01]"
                    }`}
                  >
                    <div>
                      <div className="font-bold">{c.type}</div>
                      <div
                        className={`text-xs ${active ? "text-white/70" : "text-muted"}`}
                      >
                        {patient?.full_name} · {formatDateTime(c.starts_at)}
                      </div>
                    </div>
                    <StatusBadge status={c.status} />
                  </button>
                );
              })}
              {visible.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">
                  Nenhuma consulta na agenda.
                </p>
              ) : null}
            </div>
          </div>

          <div className="card-surface flex min-h-[420px] flex-col p-5">
            {selected ? (
              <>
                <h3 className="mb-1 font-satoshi text-lg font-bold">
                  {selected.type}
                </h3>
                <p className="mb-4 text-sm text-muted">
                  {formatDateTime(selected.starts_at)} –{" "}
                  {formatTime(selected.ends_at)}
                </p>
                <StatusBadge status={selected.status} />
                <p className="mt-4 text-sm">
                  {selected.notes ?? "Sem observações clínicas."}
                </p>
                <div className="mt-6 flex-1">
                  <p className="label-caps mb-3">Histórico / chat</p>
                  <div className="flex max-h-56 flex-col gap-2 overflow-y-auto">
                    {(selected.chat_log ?? []).map((msg, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-bg px-3 py-2 text-sm"
                      >
                        <div className="text-[11px] font-bold">{msg.author}</div>
                        <div>{msg.message}</div>
                      </div>
                    ))}
                    {(selected.chat_log ?? []).length === 0 ? (
                      <p className="text-xs text-muted">
                        Nenhuma mensagem ainda.
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Pergunte ao assistente…"
                    className="flex-1 rounded-full border border-card-border bg-card px-4 py-2.5 text-sm outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") sendChat();
                    }}
                  />
                  <Button onClick={sendChat} className="!px-4">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted">
                Selecione uma consulta para ver detalhes.
              </p>
            )}
          </div>
        </div>
      )}

      {tab === "disponibilidade" && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {availability.map((slot) => {
            const pro = profiles.find((p) => p.id === slot.professional_id);
            return (
              <div key={slot.id} className="card-surface p-5">
                <p className="label-caps mb-2">
                  {WEEKDAYS[slot.weekday] ?? "Dia"}
                </p>
                <p className="font-satoshi text-xl font-bold">
                  {slot.start_time} – {slot.end_time}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {pro?.full_name ?? "Profissional"}
                </p>
                <div className="mt-3">
                  <StatusBadge status={slot.active ? "ativo" : "inativo"} />
                </div>
              </div>
            );
          })}
          {availability.length === 0 ? (
            <div className="card-surface p-8 text-sm text-muted md:col-span-2">
              Nenhuma disponibilidade cadastrada.
            </div>
          ) : null}
        </div>
      )}

      {tab === "chat" && (
        <div className="card-surface mx-auto max-w-2xl p-6">
          <h3 className="mb-2 font-satoshi text-xl font-bold">
            Assistente fertify
          </h3>
          <p className="mb-5 text-sm text-muted">
            Respostas simuladas sobre ciclo, exames, agenda e medicações.
          </p>
          <div className="mb-4 flex min-h-[240px] flex-col gap-2 rounded-2xl bg-bg p-4">
            {(selected?.chat_log ?? []).map((msg, i) => (
              <div key={i} className="rounded-xl bg-card px-3 py-2 text-sm border border-card-border">
                <div className="text-[11px] font-bold">{msg.author}</div>
                <div>{msg.message}</div>
              </div>
            ))}
            {(selected?.chat_log ?? []).length === 0 ? (
              <p className="text-sm text-muted">
                Olá! Pergunte algo como “quando é meu próximo exame?”
              </p>
            ) : null}
          </div>
          <div className="flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Digite sua pergunta…"
              className="flex-1 rounded-full border border-card-border px-4 py-2.5 text-sm outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") sendChat();
              }}
            />
            <Button onClick={sendChat}>Enviar</Button>
          </div>
        </div>
      )}

      <Modal open={bookOpen} onClose={() => setBookOpen(false)} title="Agendar consulta">
        <form onSubmit={book} className="flex flex-col gap-4">
          {!isPatient ? (
            <Field
              label="Paciente"
              as="select"
              value={form.patient_id || patients[0]?.id}
              onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
              options={patients.map((p) => ({
                value: p.id,
                label: p.full_name,
              }))}
            />
          ) : null}
          <Field
            label="Profissional"
            as="select"
            value={form.professional_id}
            onChange={(e) =>
              setForm({ ...form, professional_id: e.target.value })
            }
            options={doctors.map((d) => ({
              value: d.id,
              label: d.full_name,
            }))}
          />
          <Field
            label="Tipo"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          />
          <Field
            label="Data e hora"
            type="datetime-local"
            required
            value={form.starts_at}
            onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
          />
          <p className="text-xs text-muted">
            Disponibilidade de referência:{" "}
            {availability
              .map(
                (a) =>
                  `${WEEKDAYS[a.weekday]} ${a.start_time}-${a.end_time}`
              )
              .join(" · ") || "não configurada"}
          </p>
          <Button type="submit">Confirmar agendamento</Button>
        </form>
      </Modal>
    </div>
  );
}
