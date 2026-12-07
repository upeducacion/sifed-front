import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SustentacionCard from "@/components/portal/sustentaciones/sustentacion-card";
import { separarSustentaciones } from "@/lib/sustentaciones";
import { obtenerSustentaciones } from "@/lib/sustentaciones-noticias";

/** Bloque de la portada: muestra las próximas sustentaciones y se oculta si no hay ninguna. */
export default async function SustentacionesSection() {
  const { proximas } = separarSustentaciones(await obtenerSustentaciones());
  if (proximas.length === 0) return null;

  return (
    <section className="bg-white py-16" aria-labelledby="sustentaciones-home">
      <div className="page-shell">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="sustentaciones-home" className="font-serif text-3xl font-black tracking-tight text-brand-950 md:text-4xl">
              Próximas sustentaciones
            </h2>
          </div>
          <Link
            href="/sustentaciones"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-950"
          >
            Ver todas <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {proximas.slice(0, 3).map((s) => (
            <SustentacionCard key={s.resolucion} sustentacion={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
