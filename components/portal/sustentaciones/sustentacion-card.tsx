import { getStorageUrl } from "@/lib/utils";
import { fechaLarga, hora, type Sustentacion } from "@/lib/sustentaciones";

/** Cada sustentación se publica como su flyer; se abre completo en una pestaña nueva. */
export default function SustentacionCard({ sustentacion: s }: { sustentacion: Sustentacion }) {
  // Las publicaciones anteriores no traen flyer guardado: se genera al vuelo con los mismos datos
  const datos = Buffer.from(JSON.stringify({ ...s, flyer: undefined })).toString("base64url");
  const url = s.flyer ? getStorageUrl(s.flyer) : `/api/sustentaciones/flyer?d=${datos}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block overflow-hidden rounded-lg border border-brand-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      {/* <img> a propósito: el flyer ya es un PNG listo y next/image no admite rutas locales con parámetros */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={`Flyer de la sustentación de ${s.tesista}, ${fechaLarga(s.fecha)} a las ${hora(s.fecha)} h`}
        width={1080}
        height={1350}
        loading="lazy"
        className="aspect-[4/5] w-full bg-brand-100 object-cover"
      />
    </a>
  );
}
