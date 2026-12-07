/**
 * Sustentaciones de tesis programadas por la Unidad de Posgrado.
 *
 * Se publican desde Admin > Sustentaciones (subiendo la resolución en PDF o Word).
 * Cuando pasa la fecha y hora, la sustentación deja de mostrarse en el sitio.
 * La hora es la de Huancayo (UTC-5).
 */
export interface Sustentacion {
  resolucion: string;
  tesista: string;
  programa: string;
  grado: string;
  titulo: string;
  /** Fecha y hora con zona horaria de Perú, por ejemplo "2026-11-25T10:00:00-05:00". */
  fecha: string;
  lugar: string;
  presidente: string;
  secretaria: string;
  jurados: string[];
  accesitario?: string;
  /** Flyer generado al publicar (imagen de la noticia). No viene de la resolución. */
  flyer?: string;
}

/** Sustentaciones cargadas en el código. Se publican desde Admin > Sustentaciones, así que va vacía. */
export const SUSTENTACIONES: Sustentacion[] = [];

/** Separa las sustentaciones: las próximas se muestran (de la más cercana a la más lejana); las pasadas se descartan. */
export function separarSustentaciones(lista: Sustentacion[] = SUSTENTACIONES, ahora = new Date()) {
  const instante = (s: Sustentacion) => new Date(s.fecha).getTime();
  const proximas = lista
    .filter((s) => instante(s) >= ahora.getTime())
    .sort((a, b) => instante(a) - instante(b));
  const realizadas = lista
    .filter((s) => instante(s) < ahora.getTime())
    .sort((a, b) => instante(b) - instante(a));
  return { proximas, realizadas };
}

const ZONA = "America/Lima";

export function fechaLarga(fecha: string) {
  const texto = new Intl.DateTimeFormat("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: ZONA,
  }).format(new Date(fecha));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function hora(fecha: string) {
  return new Intl.DateTimeFormat("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: ZONA,
  }).format(new Date(fecha));
}

/** Día y mes abreviado para la insignia de fecha. */
export function diaYMes(fecha: string) {
  const d = new Date(fecha);
  return {
    dia: new Intl.DateTimeFormat("es-PE", { day: "2-digit", timeZone: ZONA }).format(d),
    mes: new Intl.DateTimeFormat("es-PE", { month: "short", timeZone: ZONA })
      .format(d)
      .replace(".", "")
      .toUpperCase(),
  };
}
