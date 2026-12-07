import { galeriasApi, Galeria } from "@/lib/api/galerias";
import OrbitGallery from "./orbit-gallery";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

async function getPhotosByCategory(categoria: string) {
  try {
    const response = await galeriasApi.getPublic({ 
      categoria, 
      per_page: 2, // 2 álbumes por categoría
      sort: 'fecha_evento',
      direction: 'desc'
    });
    
    // De cada álbum tomamos las 5 fotos más representativas
    return response.data.flatMap((g: Galeria) => 
      (g.fotos || []).slice(0, 5).map(f => ({
        url: f.archivo_url,
        title: g.titulo,
        category: g.categoria
      }))
    );
  } catch (err) {
    console.error("Error en getPhotosByCategory:", err);
    return [];
  }
}

export default async function InstitutionalShowcase() {
  // Peticiones paralelas por categoría
  const [sust, inv, eve, inst] = await Promise.all([
    getPhotosByCategory("sustentaciones"),
    getPhotosByCategory("investigacion"),
    getPhotosByCategory("eventos"),
    getPhotosByCategory("institucional"),
  ]);

  const allAvailable = [...sust, ...inv, ...eve, ...inst];
  
  if (allAvailable.length === 0) return null;

  // Alternamos categorías para que la rueda no agrupe fotos del mismo álbum
  const groups = [sust, inv, eve, inst];
  const interleaved = Array.from({ length: Math.max(...groups.map((g) => g.length)) })
    .flatMap((_, i) => groups.map((g) => g[i]).filter(Boolean));

  const fotos = interleaved.map(({ url, title }) => ({ url, title }));
  const frase = "Las sustentaciones, clases y ceremonias que han marcado nuestra formación de posgrado.";

  return (
    <section
      className="relative w-full overflow-hidden border-b border-border bg-brand-50 [--u:0.62px] md:h-[max(calc(760*var(--u)),520px)] md:[--u:clamp(0.42px,0.0778vw,1.25px)]"
    >
      {/* Celular: primero el texto y debajo el arco de fotos, más grandes */}
      <div className="px-6 pt-12 text-center md:hidden">
        <h2 className="font-serif text-3xl font-black leading-tight tracking-tight text-brand-950">
          Memoria institucional
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-brand-800/85">{frase}</p>
        <Link
          href="/galeria-fotos"
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-800"
        >
          Ver el archivo completo <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* La rueda: en celular ocupa su propio espacio; en pantalla ancha es el fondo de toda la sección */}
      <div className="relative h-[215px] md:static md:h-0">
        <OrbitGallery photos={fotos} />
      </div>

      {/* Pantalla ancha: la frase y el texto van dentro del arco, bajo las tarjetas */}
      <p
        className="absolute left-1/2 z-10 hidden -translate-x-1/2 text-center font-serif font-black leading-tight tracking-tight text-brand-950 md:block"
        style={{ top: "calc(340 * var(--u))", width: "min(calc(640 * var(--u)), 88%)", fontSize: "max(calc(34 * var(--u)), 1.3rem)" }}
      >
        {frase}
      </p>
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto hidden max-w-2xl px-6 pb-14 text-center md:block">
        <h2 className="font-serif text-5xl font-black leading-tight tracking-tight text-brand-950">
          Memoria institucional
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-brand-800/80">
          Sustentaciones, investigaciones y actividades de la Unidad de Posgrado de la Facultad de Educación,
          registradas en fotos.
        </p>
        <Link
          href="/galeria-fotos"
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-800"
        >
          Ver el archivo completo <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
