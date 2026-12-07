import { UnoptImage } from "@/components/ui/unopt-image";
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
      <div className="relative aspect-[4/5] bg-brand-100">
        <UnoptImage
          src={url}
          alt={`Flyer de la sustentación de ${s.tesista}, ${fechaLarga(s.fecha)} a las ${hora(s.fecha)} h`}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover"
        />
      </div>
    </a>
  );
}
