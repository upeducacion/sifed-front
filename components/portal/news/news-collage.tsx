import { NoticiaService } from '@/lib/services/noticia-service';
import { NewsCard } from './news-card';
import { ArrowRight, Calendar, ChevronRight } from 'lucide-react';
import { getStorageUrl } from '@/lib/utils';
import { separarComunicados, tipoComunicadoDeCategoria } from '@/lib/noticias';
import { ComunicadosSlider, type Comunicado } from './comunicados-slider';
import { InformacionImportante } from './informacion-importante';
import ScrubReveal from '@/components/ui/scrub-reveal';
import { UnoptImage } from "@/components/ui/unopt-image";
import Link from 'next/link';

export async function NewsCollage() {
  let news = [];
  
  try {
    const response = await NoticiaService.getAllPublic(1);
    news = Array.isArray(response) ? response : (response?.data || []);
  } catch (error) {
    console.error("Failed to fetch news on server:", error);
    // En caso de error de red, devolvemos null para no romper la portada
    return null; 
  }

  if (!news || news.length === 0) return null;

  // Los comunicados van fijos arriba; el collage solo muestra las eventuales
  const { permanentes, temporales, eventuales } = separarComunicados(news);

  // El carrusel lleva los comunicados con vigencia; si no hay ninguno, muestra los 6 más recientes
  // (cada uno con su fecha) para que la sección no desaparezca. La información permanente va aparte.
  const recientes = [...news]
    .filter((n) => tipoComunicadoDeCategoria(n.categoria) === "temporal")
    .sort((a, b) => b.fecha_publicacion.localeCompare(a.fecha_publicacion))
    .slice(0, 6);
  const comunicados: Comunicado[] = (temporales.length > 0 ? temporales : recientes).map((n) => ({
    id: n.id,
    slug: n.slug,
    titulo: n.titulo,
    imagen: n.imagen_url ? getStorageUrl(n.imagen_url) : null,
    fecha: n.fecha_humana,
  }));

  // Separar: 1 Principal (Hero) y 3 Secundarias (Lista)
  const heroNews = eventuales[0];
  const listNews = eventuales.slice(1, 4);

  return (
    <>
    {(comunicados.length > 0 || permanentes.length > 0 || heroNews) && (
    <section className="container-query-name w-full bg-white px-4 py-10 sm:py-12 md:px-8">
      <div className="page-shell-wide">

        {/* COMUNICADOS (carrusel) e INFORMACIÓN IMPORTANTE comparten la fila; cada uno es su propio bloque */}
        {(comunicados.length > 0 || permanentes.length > 0) && (
          <div
            className={
              "grid grid-cols-1 items-start gap-8 " +
              (comunicados.length > 0 && permanentes.length > 0 ? "lg:grid-cols-[minmax(0,1fr)_24rem] " : "") +
              (heroNews ? "mb-12 sm:mb-16" : "")
            }
          >
            {comunicados.length > 0 && <ComunicadosSlider items={comunicados} />}
            <InformacionImportante noticias={permanentes} />
          </div>
        )}

        {heroNews && (<>
        {/* Header de Sección */}
        <div className="mb-8 flex items-end justify-between border-b border-border pb-5 sm:mb-10 sm:pb-6">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-uncp-gold mb-2 block">
              Actualidad Institucional
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-black text-brand-950 leading-tight">
              Últimas Noticias
            </h2>
          </div>
          <Link 
            href="/noticias" 
            className="hidden md:flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-800 transition-colors group"
          >
            Ver todas las noticias 
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          
          {/* 1. HERO PRINCIPAL (Columna Izquierda - 7/12) */}
          <ScrubReveal className="h-[min(112vw,32rem)] min-h-[24rem] lg:col-span-7 lg:h-[600px]">
            <NewsCard
              noticia={heroNews}
              featured={true}
              className="h-full shadow-xl hover:shadow-2xl transition-shadow duration-500 rounded-lg"
            />
          </ScrubReveal>

          {/* 2. LISTA LATERAL (Columna Derecha - 5/12) */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full">
            <div className="space-y-6">
              {listNews.map((item) => (
                <Link 
                  key={item.id} 
                  href={`/noticias/${item.slug}`}
                  className="group flex items-start gap-3 rounded-lg border border-transparent p-3 transition-colors hover:border-border-subtle hover:bg-surface-subtle sm:gap-5 sm:p-4"
                >
                  {/* Thumbnail */}
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl shadow-sm sm:h-24 sm:w-24 md:h-32 md:w-32">
                    {item.imagen_url ? (
                      <UnoptImage
                        src={getStorageUrl(item.imagen_url)}
                        alt={item.titulo}
                        fill
                        sizes="(max-width: 768px) 96px, 128px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full bg-brand-50 flex items-center justify-center">
                        <span className="text-brand-200 text-xs">Sin imagen</span>
                      </div>
                    )}
                  </div>

                  {/* Contenido */}
                  <div className="flex-1 min-w-0 py-1">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-brand-400 uppercase tracking-wider mb-2">
                      <Calendar className="h-3 w-3" />
                      {item.fecha_humana}
                    </div>
                    <h3 className="font-serif font-bold text-brand-950 text-lg leading-tight mb-2 group-hover:text-brand-600 transition-colors line-clamp-2">
                      {item.titulo}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                      {item.resumen}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Mobile CTA */}
            <div className="mt-8 md:hidden">
              <Link 
                href="/noticias" 
                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-brand-50 text-brand-700 font-bold text-sm hover:bg-brand-100 transition-colors"
              >
                Ver todas las noticias <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

        </div>
        </>)}
      </div>
    </section>
    )}
    </>
  );
}
