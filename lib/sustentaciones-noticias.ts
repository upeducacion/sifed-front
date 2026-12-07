import { NoticiaService } from "@/lib/services/noticia-service";
import type { Noticia } from "@/types/noticia";
import { SUSTENTACIONES, fechaLarga, hora, type Sustentacion } from "@/lib/sustentaciones";

/**
 * Cada sustentación se guarda como una noticia de la sección "Sustentaciones"
 * (Admin > Noticias). Los datos viajan dentro del contenido en un comentario HTML
 * invisible, y a la vista va un resumen legible.
 */
export const SECCION_SUSTENTACIONES = "Sustentaciones";
const MARCA = "SUSTENTACION";

const normalizar = (t: string) =>
  t.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function esSeccionSustentaciones(nombre?: string | null) {
  return !!nombre && normalizar(nombre) === normalizar(SECCION_SUSTENTACIONES);
}

/** Contenido HTML de la noticia: texto visible + datos estructurados ocultos. */
export function contenidoDeSustentacion(s: Sustentacion): string {
  const datos = JSON.stringify({ ...s, flyer: undefined }).replace(/--/g, "\\u002d\\u002d");
  return [
    `<!--${MARCA}:${datos}-->`,
    `<p><strong>${esc(s.tesista)}</strong> sustentará su tesis para optar el grado de ${esc(s.grado)}.<br><strong>Programa:</strong> ${esc(s.programa)}</p>`,
    `<p><strong>Tesis:</strong> ${esc(s.titulo)}</p>`,
    `<p><strong>Fecha:</strong> ${esc(fechaLarga(s.fecha))}, ${esc(hora(s.fecha))} h<br><strong>Lugar:</strong> ${esc(s.lugar)}</p>`,
    `<p><strong>Presidente:</strong> ${esc(s.presidente)}<br><strong>Secretaria:</strong> ${esc(s.secretaria)}<br><strong>Jurados:</strong> ${esc(s.jurados.join("; "))}${s.accesitario ? `<br><strong>Accesitario:</strong> ${esc(s.accesitario)}` : ""}</p>`,
    `<p><small>Resolución N.° ${esc(s.resolucion)}</small></p>`,
  ].join("\n");
}

export function tituloDeSustentacion(s: Sustentacion) {
  return `Sustentación de tesis: ${s.tesista}`;
}

export function resumenDeSustentacion(s: Sustentacion) {
  return `${fechaLarga(s.fecha)}, ${hora(s.fecha)} h. ${s.programa}.`;
}

/** Extrae los datos guardados en una noticia; devuelve null si no es una sustentación. */
export function sustentacionDeNoticia(noticia: Pick<Noticia, "contenido">): Sustentacion | null {
  const m = noticia.contenido?.match(new RegExp(`<!--${MARCA}:(.*?)-->`, "s"));
  if (!m) return null;
  try {
    const s = JSON.parse(m[1]) as Sustentacion;
    return s.tesista && s.fecha ? s : null;
  } catch {
    return null;
  }
}

/** Sustentaciones publicadas en el panel, más las cargadas de inicio en el código (sin duplicar por resolución). */
export async function obtenerSustentaciones(): Promise<Sustentacion[]> {
  const porResolucion = new Map<string, Sustentacion>();
  for (const s of SUSTENTACIONES) porResolucion.set(s.resolucion, s);

  try {
    for (const n of await NoticiaService.getSustentacionesPublic()) {
      if (n.estado !== "publicado") continue;
      const s = sustentacionDeNoticia(n);
      if (s) porResolucion.set(s.resolucion, { ...s, flyer: n.imagen_url ?? undefined });
    }
  } catch (error) {
    console.error("No se pudieron leer las sustentaciones del panel:", error);
  }

  return [...porResolucion.values()];
}
