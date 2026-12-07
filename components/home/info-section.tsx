import Link from "next/link";
import { UnoptImage } from "@/components/ui/unopt-image";

const tramites = [
  { label: "Constancia de egresado", href: "/tramites/constancia-egresado" },
  { label: "Récord académico", href: "/tramites/record-academico" },
  { label: "Reserva de matrícula", href: "/tramites/reserva-matricula" },
  { label: "Mesa de partes", href: "/tramites/mesa-de-partes" },
];

const tarjeta = "flex flex-col overflow-hidden rounded-lg border border-brand-950/10 bg-white shadow-sm";
const foto = "relative aspect-[3/2] overflow-hidden bg-brand-100";
const imagen = "object-cover transition-transform duration-500 group-hover:scale-[1.03]";
const enlace = "text-sm font-bold text-brand-700 underline-offset-4 hover:text-brand-950 hover:underline";

export default function InfoSection() {
  return (
    <section className="border-b border-border bg-brand-50/50 py-16 md:py-24">
      <div className="page-shell-wide">
        <h2 className="mb-8 font-serif text-3xl font-black tracking-tight text-brand-950 md:text-4xl">
          Para estudiantes y postulantes
        </h2>

        <div className="grid gap-6 md:grid-cols-3">
          <Link href="/posgrado/admision" className={`group ${tarjeta}`}>
            <div className={foto}>
              <UnoptImage
                src="/galeria/investigacion/inv03.jpg"
                alt="Postulantes rindiendo el examen de admisión"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className={imagen}
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="font-serif text-xl font-black tracking-tight text-brand-950">Admisión</h3>
              <p className="mt-2 flex-1 text-base leading-relaxed text-brand-800/80">
                Requisitos, cronograma y pasos para postular a la maestría o al doctorado.
              </p>
              <span className={`${enlace} mt-4`}>Ver admisión</span>
            </div>
          </Link>

          <Link href="/repositorio" className={`group ${tarjeta}`}>
            <div className={foto}>
              <UnoptImage
                src="/galeria/sustentacion/tesis07.jpg"
                alt="Sustentación de tesis en la Facultad de Educación"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className={imagen}
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="font-serif text-xl font-black tracking-tight text-brand-950">Investigación</h3>
              <p className="mt-2 flex-1 text-base leading-relaxed text-brand-800/80">
                Tesis de maestría y doctorado, y artículos publicados por la Unidad.
              </p>
              <span className={`${enlace} mt-4`}>Ir al repositorio</span>
            </div>
          </Link>

          <div className={tarjeta}>
            <div className={foto}>
              <UnoptImage
                src="/galeria/eventos/evento02.jpeg"
                alt="Pabellón de la Facultad de Educación de la UNCP"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="font-serif text-xl font-black tracking-tight text-brand-950">Trámites frecuentes</h3>
              <ul className="mt-2 flex-1">
                {tramites.map((t) => (
                  <li key={t.href} className="border-b border-brand-950/10 last:border-0">
                    <Link
                      href={t.href}
                      className="flex items-center justify-between py-2 font-semibold text-brand-950 hover:text-brand-600"
                    >
                      {t.label}
                      <span aria-hidden="true" className="text-brand-400">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/tramites" className={`${enlace} mt-4`}>
                Ver todos los trámites
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
