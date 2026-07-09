"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import Button from "@/components/fertify/Button";
import Field from "@/components/fertify/Field";
import Modal from "@/components/fertify/Modal";
import PageHeader from "@/components/fertify/PageHeader";
import StatusBadge from "@/components/fertify/StatusBadge";
import { createEntity, updateEntity } from "@/lib/data/store";
import { useEntities } from "@/lib/hooks/useEntities";
import { useSession } from "@/lib/hooks/useSession";

export default function EducacaoPage() {
  const { session } = useSession();
  const router = useRouter();
  const courses = useEntities("coursify_courses");
  const lessons = useEntities("coursify_lessons");
  const enrollments = useEntities("coursify_enrollments");
  const students = useEntities("coursify_students");
  const instructors = useEntities("coursify_instructors");
  const [tab, setTab] = useState("cursos");
  const [open, setOpen] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    duration_hours: "8",
  });
  const [lessonForm, setLessonForm] = useState({
    title: "",
    duration_min: "30",
    video_url: "",
    document_name: "",
  });

  const myStudent = students.find((s) => s.profile_id === session?.profileId);
  const myInstructor = instructors.find(
    (i) => i.profile_id === session?.profileId
  );
  const canManage =
    session?.role === "admin" ||
    session?.role === "teacher" ||
    Boolean(myInstructor);

  const visibleCourses = useMemo(() => {
    if (session?.role === "student" && myStudent) {
      const ids = new Set(
        enrollments
          .filter((e) => e.student_id === myStudent.id)
          .map((e) => e.course_id)
      );
      return courses.filter((c) => ids.has(c.id) || c.status === "publicado");
    }
    return courses;
  }, [courses, enrollments, myStudent, session?.role]);

  function createCourse(e: React.FormEvent) {
    e.preventDefault();
    const instructorId = myInstructor?.id ?? instructors[0]?.id;
    if (!instructorId) return;
    const course = createEntity("coursify_courses", {
      title: form.title,
      description: form.description,
      instructor_id: instructorId,
      status: "publicado",
      duration_hours: Number(form.duration_hours) || 8,
      cover_color: "#1A1A2E",
    });
    setOpen(false);
    setSelectedCourse(course.id);
    setForm({ title: "", description: "", duration_hours: "8" });
  }

  function addLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCourse) return;
    const order =
      lessons.filter((l) => l.course_id === selectedCourse).length + 1;
    createEntity("coursify_lessons", {
      course_id: selectedCourse,
      title: lessonForm.title,
      order,
      duration_min: Number(lessonForm.duration_min) || 30,
      video_url: lessonForm.video_url || undefined,
      document_name: lessonForm.document_name || undefined,
      content: "Conteúdo da aula",
    });
    setLessonOpen(false);
    setLessonForm({
      title: "",
      duration_min: "30",
      video_url: "",
      document_name: "",
    });
  }

  function enroll(courseId: string) {
    if (!myStudent) {
      const student = createEntity("coursify_students", {
        profile_id: session!.profileId,
      });
      createEntity("coursify_enrollments", {
        course_id: courseId,
        student_id: student.id,
        progress: 0,
        status: "inscrito",
      });
      return;
    }
    const exists = enrollments.find(
      (e) => e.course_id === courseId && e.student_id === myStudent.id
    );
    if (exists) {
      router.push(`/educacao/cursos/${courseId}`);
      return;
    }
    createEntity("coursify_enrollments", {
      course_id: courseId,
      student_id: myStudent.id,
      progress: 0,
      status: "inscrito",
    });
  }

  function issueCertificate(enrollmentId: string) {
    updateEntity("coursify_enrollments", enrollmentId, {
      status: "concluido",
      progress: 100,
      completed_at: new Date().toISOString(),
      certificate_url: `certificado-${enrollmentId}.pdf`,
    });
  }

  return (
    <div>
      <PageHeader
        title="Educação"
        tabs={[
          { id: "cursos", label: "Cursos" },
          { id: "matriculas", label: "Matrículas" },
          { id: "certificados", label: "Certificados" },
        ]}
        activeTab={tab}
        onTabChange={setTab}
        action={
          canManage ? (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> Novo curso
            </Button>
          ) : null
        }
      />

      {tab === "cursos" && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => {
            const courseLessons = lessons
              .filter((l) => l.course_id === course.id)
              .sort((a, b) => a.order - b.order);
            const enrollment = myStudent
              ? enrollments.find(
                  (e) =>
                    e.course_id === course.id && e.student_id === myStudent.id
                )
              : undefined;
            return (
              <div key={course.id} className="card-surface flex flex-col overflow-hidden">
                <div
                  className="flex h-28 items-end p-4 text-white"
                  style={{
                    background: `linear-gradient(135deg, ${course.cover_color ?? "#1A1A2E"}, #111)`,
                  }}
                >
                  <div>
                    <StatusBadge status={course.status} />
                    <h3 className="mt-2 font-satoshi text-xl font-black">
                      {course.title}
                    </h3>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="mb-3 text-sm text-muted">{course.description}</p>
                  <p className="mb-4 text-xs text-muted">
                    {course.duration_hours}h · {courseLessons.length} aulas
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button
                      variant="dark"
                      className="!h-9 !px-3"
                      onClick={() =>
                        router.push(`/educacao/cursos/${course.id}`)
                      }
                    >
                      Abrir
                    </Button>
                    {session?.role === "student" || session?.role === "admin" ? (
                      <Button
                        variant="outline"
                        className="!h-9 !px-3"
                        onClick={() => enroll(course.id)}
                      >
                        {enrollment ? "Continuar" : "Matricular"}
                      </Button>
                    ) : null}
                    {canManage ? (
                      <Button
                        variant="ghost"
                        className="!h-9 !px-3"
                        onClick={() => {
                          setSelectedCourse(course.id);
                          setLessonOpen(true);
                        }}
                      >
                        + Aula
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "matriculas" && (
        <div className="flex flex-col gap-3">
          {enrollments
            .filter((e) =>
              session?.role === "student" && myStudent
                ? e.student_id === myStudent.id
                : true
            )
            .map((e) => {
              const course = courses.find((c) => c.id === e.course_id);
              return (
                <div
                  key={e.id}
                  className="card-surface flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <div className="font-bold">{course?.title}</div>
                    <div className="text-xs text-muted">
                      Progresso {e.progress}%
                    </div>
                    <div className="mt-2 h-2 w-48 overflow-hidden rounded-full bg-bg">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${e.progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={e.status} />
                    <Button
                      variant="outline"
                      className="!h-9"
                      onClick={() =>
                        router.push(`/educacao/cursos/${e.course_id}`)
                      }
                    >
                      Player
                    </Button>
                    {e.progress >= 66 && e.status !== "concluido" ? (
                      <Button
                        className="!h-9"
                        onClick={() => issueCertificate(e.id)}
                      >
                        Concluir
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {tab === "certificados" && (
        <div className="grid gap-3 md:grid-cols-2">
          {enrollments
            .filter((e) => e.certificate_url)
            .filter((e) =>
              session?.role === "student" && myStudent
                ? e.student_id === myStudent.id
                : true
            )
            .map((e) => {
              const course = courses.find((c) => c.id === e.course_id);
              return (
                <div key={e.id} className="card-surface p-5">
                  <p className="label-caps mb-2">Certificado</p>
                  <h3 className="mb-2 font-satoshi text-xl font-bold">
                    {course?.title}
                  </h3>
                  <p className="mb-4 text-sm text-muted">
                    Arquivo: {e.certificate_url}
                  </p>
                  <Button
                    variant="dark"
                    onClick={() => {
                      const blob = new Blob(
                        [
                          `Certificado fertify.ai\n\nCurso: ${course?.title}\nConcluído em: ${e.completed_at}\n`,
                        ],
                        { type: "text/plain" }
                      );
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = e.certificate_url ?? "certificado.txt";
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    Baixar certificado
                  </Button>
                </div>
              );
            })}
          {enrollments.filter((e) => e.certificate_url).length === 0 ? (
            <div className="card-surface p-8 text-sm text-muted md:col-span-2">
              Nenhum certificado emitido ainda. Conclua um curso para gerar.
            </div>
          ) : null}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Novo curso">
        <form onSubmit={createCourse} className="flex flex-col gap-4">
          <Field
            label="Título"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Field
            label="Descrição"
            as="textarea"
            required
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
          />
          <Field
            label="Duração (horas)"
            type="number"
            value={form.duration_hours}
            onChange={(e) =>
              setForm({ ...form, duration_hours: e.target.value })
            }
          />
          <Button type="submit">Publicar curso</Button>
        </form>
      </Modal>

      <Modal
        open={lessonOpen}
        onClose={() => setLessonOpen(false)}
        title="Nova aula"
      >
        <form onSubmit={addLesson} className="flex flex-col gap-4">
          <Field
            label="Título da aula"
            required
            value={lessonForm.title}
            onChange={(e) =>
              setLessonForm({ ...lessonForm, title: e.target.value })
            }
          />
          <Field
            label="Duração (min)"
            type="number"
            value={lessonForm.duration_min}
            onChange={(e) =>
              setLessonForm({ ...lessonForm, duration_min: e.target.value })
            }
          />
          <Field
            label="URL do vídeo"
            value={lessonForm.video_url}
            onChange={(e) =>
              setLessonForm({ ...lessonForm, video_url: e.target.value })
            }
            placeholder="https://..."
          />
          <Field
            label="Documento"
            value={lessonForm.document_name}
            onChange={(e) =>
              setLessonForm({ ...lessonForm, document_name: e.target.value })
            }
            placeholder="apostila.pdf"
          />
          <Button type="submit">Adicionar aula</Button>
        </form>
      </Modal>
    </div>
  );
}
