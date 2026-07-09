# fertify.ai — Plano de Implementação

Plataforma SaaS premium all-in-one para clínicas de fertilidade e FIV. Aplicação real (CRUD + RBAC), UI 100% PT-BR, design language espelhando [Aura SaaS](https://aura-saas.base44.app/).

---

## 0. Estado atual do repositório

| Item | Situação |
|------|----------|
| Stack | Next.js 15.5.3, React 19, Tailwind v4, TypeScript |
| Já instalado | `recharts`, `framer-motion`, `@headlessui/react`, `next-themes` |
| Falta instalar | `lucide-react`, `@hello-pangea/dnd`, Base44 SDK (quando disponível) |
| Domínio atual | Template AI (Neuratalk / Odyssey) — **não** é Aura nem fertify |
| Auth / API / entidades | Inexistentes — páginas de auth são shells estáticos |
| Fontes | Tokens Satoshi/Inter declarados em CSS, **não carregados** |
| Layout | Sidebar larga + Tools rail — incompatível com Aura icon-sidebar |

**Decisão arquitetural:** greenfield de `app/` + shell de layout + camada de dados. Reaproveitar apenas primitivos (`Button`, `Field`, `Modal`, `Select`, `Switch`, `Tabs`, padrão de `Chart`) e o sistema de tokens Tailwind, remapeando cores para o visual Aura/fertify.

---

## 1. Design system (Aura → fertify)

### Tokens CSS (`app/globals.css`)

```css
:root {
  --bg: #F5F4F0;
  --sidebar: #18181B;
  --accent: #D4F763;          /* lime — CTAs, tabs ativos, charts */
  --hero-dark: #1A1A2E;
  --card: #FFFFFF;
  --card-border: #E5E5E5;
  --text: #1A1A1A;
  --text-muted: #6B7280;
  --radius-card: 16px;
  --radius-modal: 20px;
}
[data-theme="dark"] {
  --bg: #0F0F0F;
  --card: #1C1C1E;
  /* accent permanece #D4F763 */
}
```

### Tipografia

- CDN Fontshare no `index`/layout:  
  `https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap`
- `font-family: 'Satoshi', sans-serif` global
- Títulos de página: 900 / 36–40px  
- Valores KPI: 700 / 28–32px  
- Labels: 500 / 12–13px uppercase tracking-wide  
- Body: 400 / 14px

### Shell de layout (espelhar Aura)

```
┌────┬──────────────────────────────────────────┐
│ ⬤  │  Título da página          [CTA primário]│
│ ⬤  │  ○ Tab  ● Tab  ○ Tab                     │
│ ⬤  │                                          │
│ ⬤  │  [conteúdo — cards / tabelas / charts]   │
│    │                                          │
│ 👤 │                                          │
└────┴──────────────────────────────────────────┘
 sidebar          content #F5F4F0
 #18181B          cards brancos radius-16
 ícones only
```

- Desktop: sidebar estreita icon-only (`#18181B`), avatar embaixo, ativo = ícone lime ou círculo branco
- Mobile: bottom tab bar (módulos permitidos pelo role)
- Top bar mínima: título + tab pills + CTA
- Animações: framer-motion stagger 0.05s, hover scale 1.02, modal slide-up
- Charts: recharts barras/áreas `#D4F763` com topo arredondado

### Componentes Aura a criar

| Componente | Uso |
|------------|-----|
| `AppShell` | Sidebar + content + mobile tabs |
| `IconSidebar` | Nav por role (lucide-react) |
| `PageHeader` | Título + tabs + CTA |
| `KpiCard` | Label+ícone, número gigante, trend pill, sparkline |
| `HeroPromoCard` | 1 card escuro por dashboard |
| `QuickLinks` | Lista vertical de atalhos |
| `DataTable` | Headers bold, border-bottom, sem zebra |
| `PillTabs` | Ativo = preto/branco ou lime |
| `Modal` | radius-20, blur, motion |
| `EmptyState` | PT-BR |

---

## 2. Camada de dados (Base44 → Supabase-ready)

Espelhar schema Supabase futuro. Entity store local (Base44 mock) com CRUD síncrono/async e seed PT-BR.

### Entidades

```
profiles
consultations
fertify_cycles
fertify_phases          # estímulo | punção | fertilização | cultivo | transferência | beta
fertify_meds
fertify_exams           # sangue | ultrassom | beta-hCG (+ file upload mock)
fertify_embryos
fertify_pregnancies
fertify_babies
fertify_availability
fertify_affiliates
fertify_referrals
fertify_commissions
fertify_contracts
fertify_payments
coursify_courses
coursify_instructors
coursify_students
coursify_enrollments
```

### Estrutura proposta

```
lib/
  types/entities.ts       # tipos TS 1:1 com entidades
  data/
    store.ts              # CRUD genérico (localStorage / memória)
    seed.ts               # dados demo PT-BR
    repositories/*.ts     # um repo por entidade
  auth/
    session.ts            # Base44 auth wrapper
    rbac.ts               # matriz role → módulos / ações
  ai/
    assistant.ts          # respostas mockadas do assistente
```

Contrato de cada repo: `list`, `get`, `create`, `update`, `remove`, filtros por `clinic_id` / `patient_id` / `user_id`. Trocar implementação interna por Supabase depois sem mudar UI.

---

## 3. Auth + RBAC

### Auth

- Login email/senha + magic link (Base44 built-in; UI já preparada)
- Role em `profiles.role`
- Redirect pós-login → dashboard do role
- Middleware / guard client: bloquear rotas fora da matriz

### Matriz de módulos

| Role | Dashboard | Clínico | Agenda | Educação | Rede | Financeiro | Config |
|------|:---------:|:-------:|:------:|:--------:|:----:|:----------:|:------:|
| admin | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| professional | ✓ | ✓ | ✓ | — | — | — | perfil |
| nurse | ✓ | meds/exames | ✓ | — | — | — | perfil |
| patient | ✓ próprio | próprio ciclo | próprios | — | — | — | perfil |
| teacher | ✓ | — | — | ✓ | — | — | perfil |
| student | ✓ | — | — | inscritos | — | — | perfil |
| affiliate | ✓ | — | — | — | ✓ | — | perfil |
| finance | ✓ | — | — | — | — | ✓ | perfil |

Sidebar e bottom tabs filtrados por essa matriz. Queries sempre escopadas ao role (paciente só vê o próprio registro).

---

## 4. Rotas (App Router)

```
app/
  layout.tsx                 # Satoshi CDN, lang=pt-BR, Providers
  (auth)/
    login/page.tsx
    magic/page.tsx
  (app)/
    layout.tsx               # AppShell + RBAC
    dashboard/page.tsx
    clinico/
      page.tsx               # lista pacientes
      [patientId]/page.tsx
      ciclos/[cycleId]/page.tsx
    agenda/page.tsx
    educacao/
      page.tsx
      cursos/[courseId]/page.tsx
      player/[lessonId]/page.tsx
    rede/page.tsx
    financeiro/page.tsx
    configuracoes/page.tsx
  r/[code]/page.tsx          # landing do link de afiliado
```

Remover rotas AI legadas (`/write-copy`, `/research`, Tools rail, etc.) ou isolá-las até a migração completa.

---

## 5. Sete módulos — escopo funcional

### ① Dashboard (role-specific)

- KPIs + charts lime + 1 HeroPromoCard + QuickLinks
- Exemplos admin: ciclos ativos, taxa beta+, consultas hoje, receita mês
- Patient: fase atual, próximos exames, próxima consulta
- Affiliate: conversões, comissão pendente
- Finance: caixa, a receber, inadimplência

### ② Clínico–FIV

Fluxo E2E:
1. Criar paciente (`profiles` role=patient)
2. Abrir ciclo (`fertify_cycles`)
3. Atribuir fases (drag-and-drop ordem com `@hello-pangea/dnd`)
4. Medicações diárias (`fertify_meds`)
5. Exames + upload UI mock (`fertify_exams`)
6. Embriões / fertilização (`fertify_embryos`)
7. Gravidez + bebês (`fertify_pregnancies`, `fertify_babies`)

### ③ Agenda & Atendimento

- Disponibilidade da equipe (`fertify_availability`)
- Calendário de consultas (`consultations`)
- Histórico + chat-log
- Assistente AI: UI completa, respostas via `lib/ai/assistant.ts` (mock / Base44 AI)

### ④ Educação (Coursify)

- Teacher: criar curso → aulas (vídeo + docs) → alunos → progresso → certificado PDF/download mock
- Student: inscritos → player → progresso → certificado
- Entidades: `coursify_*`

### ⑤ Rede & Marketing

- Afiliado: link único `/r/{code}` → conversão paciente → `fertify_referrals` → `fertify_commissions`
- Dashboard de comissões

### ⑥ Financeiro

- Tesouraria (entrada/saída)
- Cobranças + pagamentos (`fertify_payments`)
- Contratos / docs legais (`fertify_contracts`)
- Export CSV/PDF de relatórios

### ⑦ Configurações

- Perfil, papéis/permissões, identidade de marca, domínios customizados (UI + persistência local/Base44)

---

## 6. Fluxos E2E (critérios de aceite)

1. **Login** → dashboard do role com KPIs/charts/quick-links  
2. **Ciclo FIV completo** paciente → ciclo → fases → meds → exames (upload) → embriões → gravidez/bebê  
3. **Agenda** disponibilidade → agendamento → aparece na agenda + histórico  
4. **Curso** teacher cria → student assiste → certificado  
5. **Afiliado** link → conversão → comissão no dashboard  
6. **Financeiro** tesouraria → billing → pagamento → contrato → export  
7. **Config** perfil / permissões / marca / domínio  
8. **Responsivo** sidebar desktop ↔ bottom tabs mobile  
9. **PT-BR** em todos os labels, empty states, erros, CTAs  

---

## 7. Dependências a adicionar

```bash
npm i lucide-react @hello-pangea/dnd
# Base44 SDK quando o pacote/credenciais estiverem disponíveis
```

Manter: `recharts`, `framer-motion`, `next-themes`, `@headlessui/react`.

---

## 8. Fases de entrega

### Fase A — Fundação
- Tokens Aura + Satoshi CDN + dark mode
- `AppShell` / `IconSidebar` / `PageHeader` / primitivos Aura
- `lib/types` + store + seed
- Auth UI + session mock + RBAC + redirect por role
- Dashboard admin funcional (KPIs + charts)

### Fase B — Clínico + Agenda
- Pacientes, ciclos, fases (DnD), meds, exames (upload UI), embriões, gravidez/bebês
- Disponibilidade, calendário, tickets, AI chat UI

### Fase C — Educação + Rede + Financeiro + Config
- Coursify completo + certificados
- Afiliados / referrals / comissões + `/r/[code]`
- Tesouraria, billing, contratos, export
- Configurações (perfil, permissões, marca, domínios)

### Fase D — Polimento
- Mobile bottom bar, animações, empty states, seed rico
- Remoção do template AI residual
- Checklist E2E dos 7 fluxos
- Preparar swap Base44 → Supabase (mesmos nomes de entidade)

---

## 9. O que reaproveitar vs descartar

| Reaproveitar | Descartar / substituir |
|--------------|------------------------|
| `Button`, `Field`, `Modal`, `Select`, `Switch`, `Tabs` | `Layout`, `Sidebar`, `Tools`, Chat AI, PythonRunner, etc. |
| Padrão `Chart` (recharts) | Templates AI em `templates/` |
| Tokens Tailwind (remapear) | Rotas `/write-copy`, `/research`, … |
| `LayoutLogin` (estrutura) | Intercom widget (opcional remover) |
| `next-themes` + `providers.tsx` | Copy EN / LoopiBot |

---

## 10. Riscos e mitigações

| Risco | Mitigação |
|-------|-----------|
| Base44 SDK indisponível no ambiente | Store local tipado com mesma API; plugar SDK depois |
| Escopo grande (7 módulos × 8 roles) | Entregar por fases A→D; seed cobre demos |
| PHI / LGPD | Sem backend real ainda; não logar dados sensíveis; preparar RLS no swap Supabase |
| Design drift vs Aura | Checklist visual por componente (KPI, tabs, hero, sidebar) |

---

## 11. Próximo passo imediato

Implementar **Fase A** na branch de feature:
1. Remapear `globals.css` + injetar Satoshi  
2. Novo `AppShell` Aura  
3. Entidades + seed + RBAC  
4. Login + dashboard admin PT-BR  

Após aprovação deste plano, iniciar código na mesma linha de branches `cursor/*-4ebc`.
