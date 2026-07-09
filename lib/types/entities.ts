export type Role =
  | "admin"
  | "professional"
  | "nurse"
  | "patient"
  | "teacher"
  | "student"
  | "affiliate"
  | "finance";

export type ModuleId =
  | "dashboard"
  | "clinico"
  | "agenda"
  | "educacao"
  | "rede"
  | "financeiro"
  | "configuracoes";

export type CyclePhaseType =
  | "estimulo"
  | "puncao"
  | "fertilizacao"
  | "cultivo"
  | "transferencia"
  | "beta";

export type ExamType = "sangue" | "ultrassom" | "beta_hcg" | "outro";

export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface Profile extends BaseEntity {
  email: string;
  full_name: string;
  role: Role;
  phone?: string;
  avatar_url?: string;
  clinic_id?: string;
  birth_date?: string;
  document?: string;
  notes?: string;
  active: boolean;
}

export interface Consultation extends BaseEntity {
  patient_id: string;
  professional_id: string;
  starts_at: string;
  ends_at: string;
  status: "agendada" | "confirmada" | "concluida" | "cancelada";
  type: string;
  notes?: string;
  chat_log?: { at: string; author: string; message: string }[];
}

export interface FertifyCycle extends BaseEntity {
  patient_id: string;
  professional_id: string;
  status: "ativo" | "pausado" | "concluido" | "cancelado";
  started_at: string;
  protocol?: string;
  notes?: string;
}

export interface FertifyPhase extends BaseEntity {
  cycle_id: string;
  type: CyclePhaseType;
  order: number;
  status: "pendente" | "em_andamento" | "concluida";
  started_at?: string;
  ended_at?: string;
  notes?: string;
}

export interface FertifyMed extends BaseEntity {
  cycle_id: string;
  patient_id: string;
  name: string;
  dosage: string;
  scheduled_at: string;
  taken_at?: string;
  status: "pendente" | "aplicada" | "atrasada" | "cancelada";
  administered_by?: string;
  notes?: string;
}

export interface FertifyExam extends BaseEntity {
  cycle_id: string;
  patient_id: string;
  type: ExamType;
  title: string;
  scheduled_at: string;
  result_value?: string;
  result_unit?: string;
  file_name?: string;
  file_url?: string;
  status: "agendado" | "realizado" | "cancelado";
  notes?: string;
}

export interface FertifyEmbryo extends BaseEntity {
  cycle_id: string;
  label: string;
  day: number;
  grade?: string;
  fertilization_outcome: "fertilizado" | "nao_fertilizado" | "em_avaliacao";
  status: "cultivo" | "transferido" | "congelado" | "descartado";
  notes?: string;
}

export interface FertifyPregnancy extends BaseEntity {
  cycle_id: string;
  patient_id: string;
  confirmed_at?: string;
  beta_value?: string;
  status: "em_acompanhamento" | "confirmada" | "negativa" | "perda";
  notes?: string;
}

export interface FertifyBaby extends BaseEntity {
  pregnancy_id: string;
  patient_id: string;
  name?: string;
  birth_date?: string;
  gender?: "feminino" | "masculino" | "nao_informado";
  weight_g?: number;
  notes?: string;
}

export interface FertifyAvailability extends BaseEntity {
  professional_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  active: boolean;
}

export interface FertifyAffiliate extends BaseEntity {
  profile_id: string;
  code: string;
  commission_rate: number;
  status: "ativo" | "inativo";
}

export interface FertifyReferral extends BaseEntity {
  affiliate_id: string;
  referred_email: string;
  referred_patient_id?: string;
  status: "pendente" | "convertido" | "expirado";
  converted_at?: string;
}

export interface FertifyCommission extends BaseEntity {
  affiliate_id: string;
  referral_id: string;
  amount: number;
  status: "pendente" | "aprovada" | "paga";
  paid_at?: string;
}

export interface FertifyContract extends BaseEntity {
  patient_id?: string;
  title: string;
  type: "tratamento" | "financeiro" | "juridico" | "outro";
  status: "rascunho" | "ativo" | "encerrado";
  file_name?: string;
  signed_at?: string;
  amount?: number;
}

export interface FertifyPayment extends BaseEntity {
  patient_id?: string;
  contract_id?: string;
  description: string;
  amount: number;
  type: "entrada" | "saida";
  category: "tesouraria" | "cobranca" | "comissao" | "outro";
  status: "pendente" | "pago" | "cancelado";
  paid_at?: string;
  method?: string;
}

export interface CoursifyCourse extends BaseEntity {
  title: string;
  description: string;
  instructor_id: string;
  status: "rascunho" | "publicado" | "arquivado";
  duration_hours: number;
  cover_color?: string;
}

export interface CoursifyInstructor extends BaseEntity {
  profile_id: string;
  bio?: string;
  specialty?: string;
}

export interface CoursifyStudent extends BaseEntity {
  profile_id: string;
}

export interface CoursifyEnrollment extends BaseEntity {
  course_id: string;
  student_id: string;
  progress: number;
  status: "inscrito" | "em_andamento" | "concluido";
  certificate_url?: string;
  completed_at?: string;
}

export interface CoursifyLesson extends BaseEntity {
  course_id: string;
  title: string;
  order: number;
  video_url?: string;
  document_name?: string;
  duration_min: number;
  content?: string;
}

export interface ClinicSettings extends BaseEntity {
  clinic_name: string;
  brand_primary: string;
  brand_accent: string;
  logo_url?: string;
  custom_domain?: string;
  support_email?: string;
}

export type EntityMap = {
  profiles: Profile;
  consultations: Consultation;
  fertify_cycles: FertifyCycle;
  fertify_phases: FertifyPhase;
  fertify_meds: FertifyMed;
  fertify_exams: FertifyExam;
  fertify_embryos: FertifyEmbryo;
  fertify_pregnancies: FertifyPregnancy;
  fertify_babies: FertifyBaby;
  fertify_availability: FertifyAvailability;
  fertify_affiliates: FertifyAffiliate;
  fertify_referrals: FertifyReferral;
  fertify_commissions: FertifyCommission;
  fertify_contracts: FertifyContract;
  fertify_payments: FertifyPayment;
  coursify_courses: CoursifyCourse;
  coursify_instructors: CoursifyInstructor;
  coursify_students: CoursifyStudent;
  coursify_enrollments: CoursifyEnrollment;
  coursify_lessons: CoursifyLesson;
  clinic_settings: ClinicSettings;
};

export type EntityName = keyof EntityMap;
