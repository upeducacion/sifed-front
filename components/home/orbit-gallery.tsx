import { UnoptImage } from "@/components/ui/unopt-image";

interface OrbitPhoto {
  url: string;
  title: string;
}

interface OrbitGalleryProps {
  photos: OrbitPhoto[];
}

// Medidas tomadas de la rueda de osmo.supply (1286px de ancho): 18 tarjetas de 259×203 a 20° entre sí,
// con el centro de cada una a 913px del centro de la rueda, que da una vuelta completa en 90 s.
// Todo va en la unidad --u (px por cada px de la referencia) para que escale con la pantalla.
const TARJETAS = 18;
const PASO_GRADOS = 360 / TARJETAS;
const u = (n: number) => `calc(${n} * var(--u))`;

export default function OrbitGallery({ photos }: OrbitGalleryProps) {
  if (photos.length === 0) return null;
  // La rueda necesita las 18 posiciones llenas: si hay menos fotos se repiten
  const cards = Array.from({ length: TARJETAS }, (_, i) => photos[i % photos.length]);

  return (
    <div
      className="rueda-memoria pointer-events-none absolute left-1/2 -translate-x-1/2"
      style={{ top: u(36), width: u(2057), height: u(2057) }}
      aria-label="Galería de fotos institucionales"
      role="img"
    >
      {cards.map((photo, i) => (
        <div
          key={`${photo.url}-${i}`}
          className="absolute left-1/2 top-1/2 overflow-hidden bg-brand-900"
          style={{
            width: u(259),
            height: u(203),
            marginLeft: u(-129.5),
            marginTop: u(-101.5),
            borderRadius: u(4.5),
            transform: `rotate(${i * PASO_GRADOS}deg) translateY(${u(-913)})`,
          }}
        >
          <UnoptImage src={photo.url} alt="" fill sizes="260px" className="object-cover" />
        </div>
      ))}
    </div>
  );
}
