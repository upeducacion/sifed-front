"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { UnoptImage } from "@/components/ui/unopt-image";
import { cn } from "@/lib/utils";

export interface Comunicado {
  id: number;
  slug: string;
  titulo: string;
  imagen?: string | null;
  /** Fecha del comunicado, por ejemplo "03 Sep, 2026". */
  fecha: string;
}

const INTERVALO_MS = 7000;

/**
 * Slider sincronizado (como "synced slider"): una imagen grande al centro y debajo una
 * tira de miniaturas con flechas. La miniatura activa lleva borde dorado y las demás
 * quedan apagadas; las dos partes siempre muestran el mismo comunicado.
 */
export function ComunicadosSlider({ items, className }: { items: Comunicado[]; className?: string }) {
  const [i, setI] = useState(0);
  const [pausado, setPausado] = useState(false);
  const reduceMotion = useReducedMotion();
  const tira = useRef<HTMLDivElement>(null);
  const total = items.length;
  const actual = items[i];

  const ir = (n: number) => setI(((n % total) + total) % total);

  // Pasa solo, salvo con el cursor o el foco encima o con movimiento reducido
  useEffect(() => {
    if (total < 2 || pausado || reduceMotion) return;
    const t = setTimeout(() => setI((n) => (n + 1) % total), INTERVALO_MS);
    return () => clearTimeout(t);
  }, [i, total, pausado, reduceMotion]);

  // Centra la miniatura activa dentro de la tira (sin mover la página)
  useEffect(() => {
    const cont = tira.current;
    const mini = cont?.children[i] as HTMLElement | undefined;
    if (!cont || !mini) return;
    cont.scrollTo({
      left: mini.offsetLeft - (cont.clientWidth - mini.clientWidth) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [i, reduceMotion]);

  if (total === 0) return null;

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Comunicados"
      className={className}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      <h2 className="mb-4 font-serif text-3xl font-black tracking-tight text-brand-950">Comunicados</h2>

      <div className="rounded-lg bg-brand-950 px-4 py-5 text-white md:px-8">
        {/* Imagen principal: todas apiladas, la activa se funde con la anterior */}
        <Link
          href={`/noticias/${actual.slug}`}
          aria-label={`Leer el comunicado: ${actual.titulo}`}
          className="relative block h-52 w-full overflow-hidden rounded-md bg-brand-900 sm:h-72 lg:h-80"
        >
          {items.map((c, n) => (
            <div
              key={c.id}
              aria-hidden={n !== i}
              className={cn(
                "absolute inset-0 transition-opacity duration-500 ease-in-out motion-reduce:transition-none",
                n === i ? "opacity-100" : "opacity-0"
              )}
            >
              {c.imagen && (
                <>
                  {/* Fondo: la misma imagen muy difuminada, para llenar el ancho sin recortar el comunicado */}
                  <UnoptImage src={c.imagen} alt="" aria-hidden fill sizes="50vw" quality={25} className="scale-125 object-cover opacity-50 blur-2xl" />
                  <UnoptImage
                    src={c.imagen}
                    alt={n === i ? c.titulo : ""}
                    fill
                    sizes="(min-width: 1024px) 40rem, 100vw"
                    className="object-contain"
                  />
                </>
              )}
            </div>
          ))}
        </Link>

        {/* Un renglón con la fecha y el título */}
        <p className="mt-3 flex items-center gap-3 text-sm" aria-live="polite">
          <span className="shrink-0 rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-bold text-gold-800">{actual.fecha}</span>
          <span className="min-w-0 truncate font-bold">{actual.titulo}</span>
        </p>

        {/* Tira de miniaturas sincronizada, con flechas redondas a los lados */}
        {total > 1 && (
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => ir(i - 1)}
              aria-label="Comunicado anterior"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/30"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div
              ref={tira}
              className="flex min-w-0 flex-1 gap-3 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto"
            >
              {items.map((c, n) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setI(n)}
                  aria-label={`Ver comunicado: ${c.titulo}`}
                  aria-current={n === i}
                  className={cn(
                    "relative aspect-video w-24 shrink-0 overflow-hidden rounded-sm bg-brand-900 transition-[opacity,box-shadow] duration-300 md:w-28",
                    n === i ? "opacity-100 ring-1 ring-uncp-gold ring-offset-2 ring-offset-brand-950" : "opacity-40 hover:opacity-70"
                  )}
                >
                  {c.imagen && <UnoptImage src={c.imagen} alt="" fill sizes="112px" className="object-cover" />}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => ir(i + 1)}
              aria-label="Comunicado siguiente"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/30"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
