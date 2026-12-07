import { Metadata } from "next";
import PageHero from "@/components/ui/page-hero";
import SustentacionCard from "@/components/portal/sustentaciones/sustentacion-card";
import { separarSustentaciones } from "@/lib/sustentaciones";
import { obtenerSustentaciones } from "@/lib/sustentaciones-noticias";

export const metadata: Metadata = {
  title: "Sustentaciones de tesis | Unidad de Posgrado Facultad de Educación UNCP",
  description:
    "Fechas, horas y jurados de las próximas sustentaciones de tesis de maestría y doctorado de la Unidad de Posgrado de la Facultad de Educación.",
};

// Se recalcula cada 5 minutos: las sustentaciones cuya fecha ya pasó dejan de mostrarse.
export const revalidate = 300;

export default async function SustentacionesPage() {
  const { proximas } = separarSustentaciones(await obtenerSustentaciones());

  return (
    <div className="min-h-screen bg-white pb-24">
      <PageHero
        title="Sustentaciones de tesis"
        subtitle="Unidad de Posgrado"
        description="Conoce la fecha, la hora y el jurado de las sustentaciones de maestría y doctorado."
        imageSrc="/images/fondouncp1920x1080.webp"
        size="compact"
        breadcrumbs={[{ label: "Sustentaciones" }]}
      />

      <div className="page-shell mt-12 space-y-14">
        <section aria-labelledby="proximas">
          <h2 id="proximas" className="text-2xl font-black text-brand-950">
            Próximas sustentaciones
          </h2>
          {proximas.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {proximas.map((s) => (
                <SustentacionCard key={s.resolucion} sustentacion={s} />
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-lg border border-brand-100 bg-brand-50 p-6 text-brand-700">
              Por ahora no hay sustentaciones programadas. Vuelve pronto.
            </p>
          )}
        </section>

      </div>
    </div>
  );
}
