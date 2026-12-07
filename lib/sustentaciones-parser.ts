import type { Sustentacion } from "@/lib/sustentaciones";

/**
 * Lee el texto de una resolución de fecha de sustentación (formato de la Unidad de Posgrado)
 * y devuelve los datos que publica el sitio. Los campos que no encuentra quedan vacíos
 * para que la persona que publica los complete antes de confirmar.
 */

const MESES: Record<string, string> = {
  enero: "01", febrero: "02", marzo: "03", abril: "04", mayo: "05", junio: "06",
  julio: "07", agosto: "08", septiembre: "09", setiembre: "09", octubre: "10",
  noviembre: "11", diciembre: "12",
};

const MINUSCULAS = new Set(["de", "del", "la", "las", "los", "y", "e", "en", "con", "para", "por", "a"]);

/** "PROGRAMA AUMEHA E INTELIGENCIA" -> "Programa AUMEHA e inteligencia" (solo si venía todo en mayúsculas). */
function aOracion(texto: string) {
  const limpio = texto.replace(/\s+/g, " ").trim().replace(/[.;]+$/, "");
  if (limpio !== limpio.toUpperCase()) return limpio;
  const palabras = limpio.toLowerCase().split(" ");
  return palabras
    .map((p, i) => (i === 0 ? p.charAt(0).toUpperCase() + p.slice(1) : p))
    .join(" ")
    .replace(/\baumeha\b/gi, "AUMEHA")
    .replace(/\b(huancayo|junin|junín|peru|perú)\b/gi, (m) => {
      const k = m.toLowerCase();
      return k === "junin" ? "Junín" : k === "peru" ? "Perú" : k.charAt(0).toUpperCase() + k.slice(1);
    });
}

/** Las resoluciones escriben los apellidos en mayúscula sin tilde; se restauran las más comunes. */
const TILDES: Record<string, string> = {
  lopez: "López", rios: "Ríos", raul: "Raúl", huaman: "Huamán", hector: "Héctor",
  jesus: "Jesús", ramirez: "Ramírez", gonzalez: "González", perez: "Pérez",
  rodriguez: "Rodríguez", fernandez: "Fernández", martinez: "Martínez", sanchez: "Sánchez",
  garcia: "García", maria: "María", jose: "José", cencia: "Cencia", crispin: "Crispín",
  educacion: "Educación", psicologia: "Psicología", mencion: "Mención", ciencias: "Ciencias",
  gestion: "Gestión", investigacion: "Investigación", docencia: "Docencia",
};

/** "HEYDI BENELLY PAULINO POMA" -> "Heydi Benelly Paulino Poma" */
function aNombre(texto: string) {
  return texto
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .split(" ")
    .map((p, i) => {
      if (i > 0 && MINUSCULAS.has(p)) return p;
      const base = p.replace(/[,.;]$/, "");
      const resto = p.slice(base.length);
      return (TILDES[base] ?? base.charAt(0).toUpperCase() + base.slice(1)) + resto;
    })
    .join(" ");
}

/** "MAESTRÍA EN EDUCACIÓN, MENCIÓN EN PSICOLOGÍA EDUCATIVA" -> con mayúscula inicial en cada palabra. */
function aTitulo(texto: string) {
  return aNombre(texto);
}

/** Nombre del jurado con su grado: "Dra. TERESA NILDA ..." -> "Dra. Teresa Nilda ..." */
function aJurado(linea: string) {
  const m = linea.match(/^(Dra?\.|Mg\.|Mag\.)\s*(.+)$/i);
  if (!m) return aNombre(linea);
  const titulo = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
  return `${titulo} ${aNombre(m[2])}`;
}

function sinTilde(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export type SustentacionLeida = Partial<Sustentacion>;

export function leerResolucion(textoCrudo: string): SustentacionLeida {
  // Une el texto en una sola línea para tolerar saltos de línea en medio de las frases.
  // Los PDF suelen traer espacios antes de la puntuación ("POMA ,", "Titulada :"): se quitan.
  const texto = textoCrudo
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,;:.])/g, "$1")
    .trim();
  const r: SustentacionLeida = {};

  const resolucion = texto.match(/RESOLUCI[ÓO]N\s+N[o°º.]*\s*([\d]+-\d{4}-[A-Z-]+\/[A-Z]+)/i);
  if (resolucion) r.resolucion = resolucion[1].toUpperCase();

  // Tesista: "presentado por doña NOMBRE, egresada/o de la ..."
  const tesista =
    texto.match(/present\s*ad\s*o\s+por\s+(?:do.a|don)\s+(.+?),\s+egresad/i) ??
    texto.match(/egresad[oa]\s+(?:do.a|don)\s+(.+?),\s+para sustentar/i);
  if (tesista) r.tesista = aNombre(tesista[1]);

  // Programa: "egresada de la MAESTRÍA EN ... de la Unidad de Posgrado"
  const programa = texto.match(/egresad[oa]\s+d(?:e la|el)\s+(.+?)\s+de la Unidad de Posgrado/i);
  if (programa) r.programa = aTitulo(programa[1]);

  // Grado: "para optar el grado Académico de Maestra|Doctor ..."
  const grado = texto.match(/para optar el grado Acad[eé]mico de\s+([A-Za-zÁÉÍÓÚáéíóú]+)/i);
  if (grado) r.grado = aNombre(grado[1]);

  // Título de la tesis
  const titulo = texto.match(/Tesis Titulada:\s*(.+?);\s*que\s+servir[aá]/i);
  if (titulo) r.titulo = aOracion(titulo[1]);

  // Fecha y hora: "para el día jueves 26 de noviembre del año 2026 a las 11:00 horas"
  const fecha = texto.match(
    /fecha de sustentaci[oó]n para el\s+d[ií]a\s+\S+\s+(\d{1,2})\s+de\s+(\S+)\s+del?\s+a[ñn]o\s+(\d{4})\s+a las\s+(\d{1,2}):(\d{2})/i
  );
  if (fecha) {
    const mes = MESES[sinTilde(fecha[2])];
    if (mes) {
      const dia = fecha[1].padStart(2, "0");
      const hh = fecha[4].padStart(2, "0");
      r.fecha = `${fecha[3]}-${mes}-${dia}T${hh}:${fecha[5]}:00-05:00`;
    }
  }

  // Lugar: "... horas en la sala de sustentaciones de la Facultad de Educación."
  const lugar = texto.match(/horas\s+en\s+(la sala[^.]+?)\./i);
  if (lugar) r.lugar = lugar[1].charAt(0).toUpperCase() + lugar[1].slice(1);

  // Jurado
  const presidente = texto.match(/PRESIDENTE\s*:\s*((?:Dra?\.|Mg\.)\s*[^:]+?)\s+SECRETARI[AO]/i);
  if (presidente) r.presidente = aJurado(presidente[1]);
  const secretaria = texto.match(/SECRETARI[AO]\s*:\s*((?:Dra?\.|Mg\.)\s*[^:]+?)\s+JURADOS/i);
  if (secretaria) r.secretaria = aJurado(secretaria[1]);

  const bloque = texto.match(/JURADOS\s*:\s*(.+?)\s+3[º°o]\s*SE[ÑN]ALAR/i);
  if (bloque) {
    const miembros = [
      ...bloque[1].matchAll(/((?:Dra?\.|Mg\.)\s*.+?)\s*\((Titular|Accesitari[oa])\)/gi),
    ];
    r.jurados = miembros
      .filter((m) => /^titular$/i.test(m[2]))
      .map((m) => aJurado(m[1].trim()));
    const accesitario = miembros.find((m) => /^accesitari/i.test(m[2]));
    if (accesitario) r.accesitario = aJurado(accesitario[1].trim());
  }

  return r;
}

/** Campos que faltan para poder publicar. */
export function camposFaltantes(s: SustentacionLeida): string[] {
  const requeridos: Array<[keyof Sustentacion, string]> = [
    ["tesista", "tesista"],
    ["programa", "programa"],
    ["titulo", "título de la tesis"],
    ["fecha", "fecha y hora"],
    ["lugar", "lugar"],
  ];
  return requeridos.filter(([k]) => !s[k]).map(([, nombre]) => nombre);
}
