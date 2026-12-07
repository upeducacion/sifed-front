import Link from "next/link";
import { ChevronRight, ImageIcon } from "lucide-react";
import { UnoptImage } from "@/components/ui/unopt-image";
import { getStorageUrl } from "@/lib/utils";
import { Noticia } from "@/types/noticia";

/**
 * Lo que siempre debe estar a mano. Comparte la fila con el carrusel de comunicados, pero es
 * otro bloque: panel claro con borde (el carrusel es oscuro) y una lista vertical.
 */
export function InformacionImportante({ noticias, className }: { noticias: Noticia[]; className?: string }) {
  if (noticias.length === 0) return null;

  return (
    <section aria-labelledby="info-importante" className={className}>
      <h2 id="info-importante" className="mb-4 font-serif text-3xl font-black tracking-tight text-brand-950">
        Información importante
      </h2>
      <div className="rounded-lg border border-brand-200 bg-brand-50 p-4 sm:p-5">
        <p className="mb-1 text-sm text-brand-800/80">Lo que siempre debes tener a mano.</p>
        <ul className="divide-y divide-brand-200">
          {noticias.map((noticia) => (
            <li key={noticia.id}>
              <Link
                href={`/noticias/${noticia.slug}`}
                className="group -mx-2 flex items-center gap-4 rounded-md px-2 py-3.5 transition-colors hover:bg-white"
              >
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-brand-100">
                  {noticia.imagen_url ? (
                    <UnoptImage src={getStorageUrl(noticia.imagen_url)} alt="" fill sizes="96px" className="object-cover" />
                  ) : (
                    <ImageIcon className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-brand-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase text-brand-600">{noticia.fecha_humana}</p>
                  <h3 className="line-clamp-2 font-bold leading-snug text-brand-950 transition-colors group-hover:text-brand-600">
                    {noticia.titulo}
                  </h3>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-brand-300 transition-all group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
