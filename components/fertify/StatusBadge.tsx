const MAP: Record<string, string> = {
  ativo: "bg-accent/50 text-accent-ink",
  ativa: "bg-accent/50 text-accent-ink",
  publicada: "bg-accent/50 text-accent-ink",
  publicado: "bg-accent/50 text-accent-ink",
  confirmada: "bg-accent/50 text-accent-ink",
  confirmado: "bg-accent/50 text-accent-ink",
  paga: "bg-accent/50 text-accent-ink",
  pago: "bg-accent/50 text-accent-ink",
  aplicada: "bg-accent/50 text-accent-ink",
  realizado: "bg-accent/50 text-accent-ink",
  concluida: "bg-accent/50 text-accent-ink",
  concluido: "bg-accent/50 text-accent-ink",
  convertido: "bg-accent/50 text-accent-ink",
  aprovada: "bg-accent/50 text-accent-ink",
  pendente: "bg-amber-100 text-amber-800",
  agendada: "bg-amber-100 text-amber-800",
  agendado: "bg-amber-100 text-amber-800",
  em_andamento: "bg-sky-100 text-sky-800",
  inscrito: "bg-sky-100 text-sky-800",
  em_acompanhamento: "bg-sky-100 text-sky-800",
  cultivo: "bg-sky-100 text-sky-800",
  atrasada: "bg-red-100 text-red-700",
  cancelada: "bg-red-100 text-red-700",
  cancelado: "bg-red-100 text-red-700",
  negativa: "bg-red-100 text-red-700",
  inativo: "bg-neutral-100 text-neutral-600",
  rascunho: "bg-neutral-100 text-neutral-600",
  congelado: "bg-violet-100 text-violet-800",
  transferido: "bg-emerald-100 text-emerald-800",
};

function labelize(value: string) {
  return value.replace(/_/g, " ");
}

export default function StatusBadge({ status }: { status: string }) {
  const cls = MAP[status] ?? "bg-neutral-100 text-neutral-700";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${cls}`}
    >
      {labelize(status)}
    </span>
  );
}
