"use client";

import {
  BookOpen,
  CalendarDays,
  HeartPulse,
  Network,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react";
import HeroPromoCard from "@/components/fertify/HeroPromoCard";
import KpiCard from "@/components/fertify/KpiCard";
import LimeChart from "@/components/fertify/LimeChart";
import PageHeader from "@/components/fertify/PageHeader";
import QuickLinks from "@/components/fertify/QuickLinks";
import { ROLE_LABELS } from "@/lib/auth/rbac";
import { useEntities } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";
import { formatCurrency } from "@/lib/utils/format";

export default function DashboardPage() {
  const { session } = useSession();
  const role = session?.role ?? "admin";
  const cycles = useEntities("fertify_cycles");
  const consultations = useEntities("consultations");
  const profiles = useEntities("profiles");
  const patients = profiles.filter((p) => p.role === "patient");
  const payments = useEntities("fertify_payments");
  const enrollments = useEntities("coursify_enrollments");
  const commissions = useEntities("fertify_commissions");
  const meds = useEntities("fertify_meds");
  const exams = useEntities("fertify_exams");
  const referrals = useEntities("fertify_referrals");
  const courses = useEntities("coursify_courses");
  const affiliates = useEntities("fertify_affiliates");

  const activeCycles = cycles.filter((c) => c.status === "ativo").length;
  const todayConsults = consultations.filter((c) => {
    const d = new Date(c.starts_at);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length;
  const revenue = payments
    .filter((p) => p.type === "entrada" && p.status === "pago")
    .reduce((s, p) => s + p.amount, 0);
  const pendingPay = payments
    .filter((p) => p.status === "pendente" && p.type === "entrada")
    .reduce((s, p) => s + p.amount, 0);

  const chartData = [
    { name: "Jan", value: 12 },
    { name: "Fev", value: 18 },
    { name: "Mar", value: 15 },
    { name: "Abr", value: 22 },
    { name: "Mai", value: 28 },
    { name: "Jun", value: 24 },
    { name: "Jul", value: activeCycles + 20 },
  ];

  const myPatientId = session?.profileId;
  const myCycle = cycles.find(
    (c) => c.patient_id === myPatientId && c.status === "ativo"
  );
  const myConsults = consultations.filter((c) => c.patient_id === myPatientId);
  const myMedsToday = meds.filter(
    (m) =>
      m.patient_id === myPatientId &&
      new Date(m.scheduled_at).toDateString() === new Date().toDateString()
  );
  const affiliate = affiliates.find(
    (a) => a.profile_id === session?.profileId
  );
  const myCommissions = commissions.filter(
    (c) => c.affiliate_id === affiliate?.id
  );
  const commissionTotal = myCommissions.reduce((s, c) => s + c.amount, 0);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        action={
          <span className="rounded-full bg-card px-4 py-2 text-xs font-medium text-muted border border-card-border">
            {ROLE_LABELS[role]}
          </span>
        }
      />

      {(role === "admin" || role === "professional") && (
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                label="Ciclos ativos"
                value={activeCycles}
                icon={HeartPulse}
                trend={12}
                delay={0}
              />
              <KpiCard
                label="Pacientes"
                value={patients.length}
                icon={Users}
                trend={8}
                delay={0.05}
              />
              <KpiCard
                label="Consultas hoje"
                value={todayConsults}
                icon={CalendarDays}
                trend={-3}
                delay={0.1}
              />
              <KpiCard
                label="Receita paga"
                value={formatCurrency(revenue)}
                icon={Wallet}
                trend={15}
                delay={0.15}
              />
            </div>
            <HeroPromoCard
              title="Acompanhe cada fase do ciclo FIV com clareza"
              subtitle="Do estímulo ao beta — medicações, exames e embriões em um fluxo contínuo."
              ctaLabel="Abrir Clínico–FIV"
              ctaHref="/clinico"
              delay={0.2}
            />
            <div className="card-surface p-5">
              <p className="label-caps mb-4">Ciclos por mês</p>
              <LimeChart data={chartData} type="bar" />
            </div>
          </div>
          <QuickLinks
            delay={0.25}
            items={[
              {
                href: "/clinico",
                title: "Pacientes & ciclos",
                subtitle: "Abrir prontuário FIV",
                icon: Stethoscope,
              },
              {
                href: "/agenda",
                title: "Agenda do dia",
                subtitle: `${todayConsults} consultas`,
                icon: CalendarDays,
              },
              {
                href: "/financeiro",
                title: "Financeiro",
                subtitle: `${formatCurrency(pendingPay)} a receber`,
                icon: Wallet,
              },
              {
                href: "/educacao",
                title: "Educação",
                subtitle: "Cursos e certificados",
                icon: BookOpen,
              },
            ]}
          />
        </div>
      )}

      {role === "nurse" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <KpiCard
                label="Medicações hoje"
                value={meds.filter((m) => m.status === "pendente").length}
                icon={HeartPulse}
                trend={5}
              />
              <KpiCard
                label="Exames agendados"
                value={exams.filter((e) => e.status === "agendado").length}
                icon={Stethoscope}
                trend={2}
                delay={0.05}
              />
              <KpiCard
                label="Consultas hoje"
                value={todayConsults}
                icon={CalendarDays}
                delay={0.1}
              />
            </div>
            <HeroPromoCard
              title="Checklist diário da enfermagem"
              subtitle="Aplique medicações, colete amostras e registre exames sem sair da agenda."
              ctaLabel="Ir para Agenda"
              ctaHref="/agenda"
            />
          </div>
          <QuickLinks
            items={[
              {
                href: "/clinico",
                title: "Medicações",
                subtitle: "Aplicações do dia",
                icon: HeartPulse,
              },
              {
                href: "/agenda",
                title: "Agenda",
                subtitle: "Atendimentos",
                icon: CalendarDays,
              },
            ]}
          />
        </div>
      )}

      {role === "patient" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <KpiCard
                label="Ciclo"
                value={myCycle ? "Ativo" : "—"}
                icon={HeartPulse}
              />
              <KpiCard
                label="Medicações hoje"
                value={myMedsToday.length}
                icon={Stethoscope}
                delay={0.05}
              />
              <KpiCard
                label="Consultas"
                value={myConsults.length}
                icon={CalendarDays}
                delay={0.1}
              />
            </div>
            <HeroPromoCard
              title="Seu tratamento, transparente"
              subtitle="Acompanhe fases, exames e resultados com a equipe da clínica."
              ctaLabel="Ver meu ciclo"
              ctaHref="/clinico"
            />
          </div>
          <QuickLinks
            items={[
              {
                href: "/clinico",
                title: "Meu ciclo",
                subtitle: "Fases e embriões",
                icon: HeartPulse,
              },
              {
                href: "/agenda",
                title: "Minhas consultas",
                subtitle: "Histórico e chat",
                icon: CalendarDays,
              },
            ]}
          />
        </div>
      )}

      {(role === "teacher" || role === "student") && (
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <KpiCard
                label="Cursos"
                value={courses.length}
                icon={BookOpen}
                trend={10}
              />
              <KpiCard
                label="Matrículas"
                value={enrollments.length}
                icon={Users}
                trend={6}
                delay={0.05}
              />
            </div>
            <HeroPromoCard
              title="Educação que eleva a clínica"
              subtitle="Crie aulas, acompanhe progresso e emita certificados."
              ctaLabel="Abrir Educação"
              ctaHref="/educacao"
            />
            <div className="card-surface p-5">
              <p className="label-caps mb-4">Engajamento</p>
              <LimeChart data={chartData} type="area" />
            </div>
          </div>
          <QuickLinks
            items={[
              {
                href: "/educacao",
                title: "Cursos",
                subtitle: "Conteúdo e alunos",
                icon: BookOpen,
              },
            ]}
          />
        </div>
      )}

      {role === "affiliate" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <KpiCard
                label="Indicações"
                value={referrals.filter((r) => r.affiliate_id === affiliate?.id).length}
                icon={Network}
                trend={20}
              />
              <KpiCard
                label="Conversões"
                value={
                  referrals.filter(
                    (r) =>
                      r.affiliate_id === affiliate?.id &&
                      r.status === "convertido"
                  ).length
                }
                icon={Users}
                delay={0.05}
              />
              <KpiCard
                label="Comissões"
                value={formatCurrency(commissionTotal)}
                icon={Wallet}
                delay={0.1}
              />
            </div>
            <HeroPromoCard
              title="Seu link único está pronto"
              subtitle="Compartilhe, acompanhe conversões e veja comissões em tempo real."
              ctaLabel="Abrir Rede"
              ctaHref="/rede"
            />
          </div>
          <QuickLinks
            items={[
              {
                href: "/rede",
                title: "Comissões",
                subtitle: "Dashboard de afiliada",
                icon: Network,
              },
            ]}
          />
        </div>
      )}

      {role === "finance" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <KpiCard
                label="Recebido"
                value={formatCurrency(revenue)}
                icon={Wallet}
                trend={11}
              />
              <KpiCard
                label="A receber"
                value={formatCurrency(pendingPay)}
                icon={Wallet}
                delay={0.05}
              />
              <KpiCard
                label="Saídas"
                value={formatCurrency(
                  payments
                    .filter((p) => p.type === "saida" && p.status === "pago")
                    .reduce((s, p) => s + p.amount, 0)
                )}
                icon={Wallet}
                trend={-4}
                delay={0.1}
              />
            </div>
            <HeroPromoCard
              title="Tesouraria e contratos sob controle"
              subtitle="Registre entradas, cobranças, pagamentos e exporte relatórios."
              ctaLabel="Abrir Financeiro"
              ctaHref="/financeiro"
            />
            <div className="card-surface p-5">
              <p className="label-caps mb-4">Fluxo mensal</p>
              <LimeChart data={chartData} type="area" />
            </div>
          </div>
          <QuickLinks
            items={[
              {
                href: "/financeiro",
                title: "Tesouraria",
                subtitle: "Caixa e cobranças",
                icon: Wallet,
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}
