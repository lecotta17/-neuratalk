"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FileText, Play } from "lucide-react";
import Button from "@/components/fertify/Button";
import PageHeader from "@/components/fertify/PageHeader";
import { updateEntity } from "@/lib/data/store";
import { useEntities, useEntity } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";

export default function CoursePlayerPage() {
  const params = useParams<{ courseId: string }>();
  const router = useRouter();
  const { session } = useSession();
  const course = useEntity("coursify_courses", params.courseId);
  const lessons = useEntities("coursify_lessons")
    .filter((l) => l.course_id === params.courseId)
    .sort((a, b) => a.order - b.order);
  const students = useEntities("coursify_students");
  const enrollments = useEntities("coursify_enrollments");
  const myStudent = students.find((s) => s.profile_id === session?.profileId);
  const enrollment = enrollments.find(
    (e) => e.course_id === params.courseId && e.student_id === myStudent?.id
  );
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const active = useMemo(
    () => lessons.find((l) => l.id === activeLessonId) ?? lessons[0],
    [lessons, activeLessonId]
  );

  if (!course) {
    return <div className="text-muted">Curso não encontrado.</div>;
  }

  function markProgress() {
    if (!enrollment || !lessons.length) return;
    const idx = lessons.findIndex((l) => l.id === active?.id);
    const progress = Math.min(
      100,
      Math.round(((idx + 1) / lessons.length) * 100)
    );
    updateEntity("coursify_enrollments", enrollment.id, {
      progress,
      status: progress >= 100 ? "concluido" : "em_andamento",
      completed_at: progress >= 100 ? new Date().toISOString() : undefined,
      certificate_url:
        progress >= 100
          ? `certificado-${enrollment.id}.pdf`
          : enrollment.certificate_url,
    });
    if (idx < lessons.length - 1) {
      setActiveLessonId(lessons[idx + 1].id);
    }
  }

  return (
    <div>
      <PageHeader
        title={course.title}
        action={
          <Button variant="outline" onClick={() => router.push("/educacao")}>
            Voltar
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="card-surface overflow-hidden">
          <div
            className="flex aspect-video items-center justify-center text-white"
            style={{
              background:
                "linear-gradient(135deg, #1A1A2E 0%, #111 60%, #18181B 100%)",
            }}
          >
            <div className="text-center">
              <Play className="mx-auto mb-3 h-12 w-12 text-accent" />
              <p className="font-satoshi text-xl font-bold">
                {active?.title ?? "Selecione uma aula"}
              </p>
              <p className="mt-1 text-sm text-white/60">
                Player de vídeo (mock) · {active?.duration_min ?? 0} min
              </p>
            </div>
          </div>
          <div className="p-5">
            <p className="mb-4 text-sm text-muted">
              {active?.content ?? course.description}
            </p>
            {active?.document_name ? (
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-bg px-3 py-1.5 text-xs font-medium">
                <FileText className="h-3.5 w-3.5" />
                {active.document_name}
              </div>
            ) : null}
            {enrollment ? (
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={markProgress}>Marcar aula concluída</Button>
                <span className="text-sm text-muted">
                  Progresso: {enrollment.progress}%
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted">
                Matricule-se no curso para registrar progresso.
              </p>
            )}
          </div>
        </div>

        <div className="card-surface p-4">
          <p className="label-caps mb-3">Aulas</p>
          <div className="flex flex-col gap-2">
            {lessons.map((lesson) => {
              const selected = active?.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`rounded-2xl px-3 py-3 text-left transition ${
                    selected
                      ? "bg-ink text-white"
                      : "bg-bg hover:scale-[1.01]"
                  }`}
                >
                  <div className="text-xs opacity-70">Aula {lesson.order}</div>
                  <div className="font-bold">{lesson.title}</div>
                  <div className={`text-xs ${selected ? "text-white/60" : "text-muted"}`}>
                    {lesson.duration_min} min
                  </div>
                </button>
              );
            })}
            {lessons.length === 0 ? (
              <p className="text-sm text-muted">Nenhuma aula cadastrada.</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
