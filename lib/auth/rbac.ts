import type { ModuleId, Role } from "@/lib/types/entities";

export const MODULE_LABELS: Record<ModuleId, string> = {
  dashboard: "Dashboard",
  clinico: "Clínico–FIV",
  agenda: "Agenda",
  educacao: "Educação",
  rede: "Rede",
  financeiro: "Financeiro",
  configuracoes: "Configurações",
};

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrador",
  professional: "Profissional",
  nurse: "Enfermeira",
  patient: "Paciente",
  teacher: "Professora",
  student: "Aluno",
  affiliate: "Afiliada",
  finance: "Financeiro",
};

const ROLE_MODULES: Record<Role, ModuleId[]> = {
  admin: [
    "dashboard",
    "clinico",
    "agenda",
    "educacao",
    "rede",
    "financeiro",
    "configuracoes",
  ],
  professional: ["dashboard", "clinico", "agenda", "configuracoes"],
  nurse: ["dashboard", "clinico", "agenda", "configuracoes"],
  patient: ["dashboard", "clinico", "agenda", "configuracoes"],
  teacher: ["dashboard", "educacao", "configuracoes"],
  student: ["dashboard", "educacao", "configuracoes"],
  affiliate: ["dashboard", "rede", "configuracoes"],
  finance: ["dashboard", "financeiro", "configuracoes"],
};

export const MODULE_PATHS: Record<ModuleId, string> = {
  dashboard: "/dashboard",
  clinico: "/clinico",
  agenda: "/agenda",
  educacao: "/educacao",
  rede: "/rede",
  financeiro: "/financeiro",
  configuracoes: "/configuracoes",
};

export function modulesForRole(role: Role): ModuleId[] {
  return ROLE_MODULES[role] ?? ["dashboard"];
}

export function canAccessModule(role: Role, moduleId: ModuleId): boolean {
  return modulesForRole(role).includes(moduleId);
}

export function defaultPathForRole(role: Role): string {
  void role;
  return MODULE_PATHS.dashboard;
}

export const DEMO_USERS: { email: string; role: Role; name: string }[] = [
  { email: "admin@fertify.ai", role: "admin", name: "Ana Administradora" },
  {
    email: "dra.marina@fertify.ai",
    role: "professional",
    name: "Dra. Marina Costa",
  },
  { email: "enfermeira@fertify.ai", role: "nurse", name: "Camila Ribeiro" },
  { email: "juliana@email.com", role: "patient", name: "Juliana Mendes" },
  {
    email: "prof.helena@fertify.ai",
    role: "teacher",
    name: "Profa. Helena Duarte",
  },
  { email: "aluno@fertify.ai", role: "student", name: "Pedro Almeida" },
  { email: "afiliada@fertify.ai", role: "affiliate", name: "Beatriz Lopes" },
  { email: "financeiro@fertify.ai", role: "finance", name: "Ricardo Souza" },
];
