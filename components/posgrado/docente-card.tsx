"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { Docente } from "@/types/docente";
import SmartProfileImage from "@/components/ui/smart-profile-image";
import { cn } from "@/lib/utils";

const aOracion = (t: string) => {
  const m = t.trim().toLowerCase();
  return m.charAt(0).toUpperCase() + m.slice(1);
};

/**
 * Tarjeta compacta que se despliega al hacer clic (patrón "click expander"):
 * foto cuadrada + nombre y categoría; abierta, la foto crece, aparece "Acerca de"
 * y una franja oscura con los enlaces del docente.
 */
export default function DocenteCard({ docente }: { docente: Docente }) {
  const [abierta, setAbierta] = useState(false);
  const panelId = useId();

  const vis = docente.config_visibilidad;
  const grados = (docente.grados || "").split(".").map((g) => g.trim()).filter(Boolean);
  const bio = vis?.mostrar_bio === false ? null : docente.biografia;
  const redes = vis?.mostrar_redes === false ? {} : docente.detalles_json?.enlaces_sociales ?? {};
  const enlaces = [
    { etiqueta: "ORCID", href: redes.orcid },
    { etiqueta: "Google Académico", href: redes.scholar },
    { etiqueta: "LinkedIn", href: redes.linkedin },
    { etiqueta: "CV", href: vis?.mostrar_cv === false ? null : docente.cv_url },
  ].filter((e): e is { etiqueta: string; href: string } => !!e.href);

  return (
    <article className="mb-5 break-inside-avoid overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-brand-950/5">
      <button
        type="button"
        onClick={() => setAbierta((v) => !v)}
        aria-expanded={abierta}
        aria-controls={panelId}
        className="flex w-full items-stretch text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600"
      >
        <span
          className={cn(
            "relative shrink-0 overflow-hidden transition-[width,height] duration-[250ms] ease-in-out motion-reduce:transition-none",
            abierta ? "h-36 w-36" : "h-24 w-24"
          )}
        >
          <SmartProfileImage src={docente.foto_url} alt="" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col justify-center px-5 py-3">
          <span className="font-serif text-lg font-bold leading-tight text-brand-950">{docente.nombre_completo}</span>
          <span className="mt-1 text-xs font-bold uppercase text-brand-700">Docente {docente.categoria}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn("mr-4 h-5 w-5 shrink-0 self-center text-brand-400 transition-transform duration-[250ms] motion-reduce:transition-none", abierta && "rotate-180")}
        />
      </button>

      {/* Altura animada sin medirla: la fila de la grilla pasa de 0fr a 1fr */}
      <div
        id={panelId}
        inert={!abierta}
        className={cn(
          "grid transition-[grid-template-rows] duration-[250ms] ease-in-out motion-reduce:transition-none",
          abierta ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          <div className="px-6 pb-6 pt-5">
            <p className="text-xs font-bold uppercase text-brand-400">Acerca de</p>
            {bio ? (
              <p className="mt-2 text-sm leading-relaxed text-brand-900/85">{bio}</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm leading-snug text-brand-900/85">
                {grados.map((g) => (
                  <li key={g}>{aOracion(g)}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-brand-950 px-6 py-5 text-white">
            {enlaces.length > 0 && (
              <>
                <p className="text-xs font-bold uppercase text-white/60">Enlaces</p>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
                  {enlaces.map((e) => (
                    <a
                      key={e.etiqueta}
                      href={e.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-bold underline-offset-4 hover:text-uncp-gold hover:underline"
                    >
                      {e.etiqueta}
                    </a>
                  ))}
                </div>
              </>
            )}
            <Link
              href={`/posgrado/plana-docente/${docente.slug}`}
              className={cn("inline-block text-sm font-bold text-uncp-gold underline-offset-4 hover:underline", enlaces.length > 0 && "mt-4")}
            >
              Ver perfil completo
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
