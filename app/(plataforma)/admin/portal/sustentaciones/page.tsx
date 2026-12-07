"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileUp, Loader2, Pencil, Trash2 } from "lucide-react";
import { NoticiaService } from "@/lib/services/noticia-service";
import { useToast } from "@/hooks/use-toast";
import { fechaLarga, hora, type Sustentacion } from "@/lib/sustentaciones";
import {
  SECCION_SUSTENTACIONES,
  contenidoDeSustentacion,
  esSeccionSustentaciones,
  resumenDeSustentacion,
  sustentacionDeNoticia,
  tituloDeSustentacion,
} from "@/lib/sustentaciones-noticias";

const VACIA: Sustentacion = {
  resolucion: "",
  tesista: "",
  programa: "",
  grado: "",
  titulo: "",
  fecha: "",
  lugar: "",
  presidente: "",
  secretaria: "",
  jurados: [],
  accesitario: "",
};

/** "2026-11-25T10:00:00-05:00" <-> valor de <input type="datetime-local"> ("2026-11-25T10:00") */
const aInput = (fecha: string) => (fecha ? fecha.slice(0, 16) : "");
const deInput = (valor: string) => (valor ? `${valor}:00-05:00` : "");

const campo =
  "w-full rounded-md border border-brand-200 bg-white px-3 py-2 text-sm text-brand-950 focus:border-brand-500 focus:outline-none";

/** Motivo legible de un error de la API (validación 422, mensaje del servidor o de red). */
function motivoDeError(error: unknown): string {
  const e = error as {
    message?: string;
    response?: { status?: number; data?: { message?: string; errors?: Record<string, string[]> } };
  };
  const estado = e.response?.status;
  const errores = e.response?.data?.errors;
  if (errores) {
    const detalle = Object.entries(errores).map(([campo, msgs]) => `${campo}: ${msgs.join(" ")}`).join(" | ");
    return `${estado ?? ""} ${detalle}`.trim();
  }
  if (estado === 401 || estado === 403) return "tu sesión no tiene permiso o expiró; vuelve a iniciar sesión";
  return `${estado ?? ""} ${e.response?.data?.message || e.message || "error desconocido"}`.trim();
}

/** Vista previa del flyer que se publicará; se actualiza sola al corregir los datos. */
function VistaFlyer({ datos }: { datos: Sustentacion }) {
  const [url, setUrl] = useState<string | null>(null);
  const clave = JSON.stringify(datos);

  useEffect(() => {
    let vigente = true;
    let objeto: string | null = null;
    const t = setTimeout(async () => {
      try {
        const res = await fetch("/api/sustentaciones/flyer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: clave,
        });
        if (!res.ok || !vigente) return;
        objeto = URL.createObjectURL(await res.blob());
        setUrl(objeto);
      } catch {
        // Si falla, la vista previa simplemente no se muestra
      }
    }, 600);
    return () => {
      vigente = false;
      clearTimeout(t);
      if (objeto) URL.revokeObjectURL(objeto);
    };
  }, [clave]);

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-brand-950">Así se verá el flyer</p>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Vista previa del flyer de la sustentación" className="w-full max-w-sm rounded-md border border-brand-100 shadow-sm" />
      ) : (
        <div className="flex aspect-[4/5] w-full max-w-sm items-center justify-center rounded-md bg-brand-50 text-sm text-brand-600">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generando flyer…
        </div>
      )}
    </div>
  );
}

export default function SustentacionesAdminPage() {
  const { showToast } = useToast();
  const [datos, setDatos] = useState<Sustentacion | null>(null);
  const [faltantes, setFaltantes] = useState<string[]>([]);
  const [leyendo, setLeyendo] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [publicadas, setPublicadas] = useState<Array<{ id: number; s: Sustentacion }>>([]);
  const [cargandoLista, setCargandoLista] = useState(true);
  const [confirmando, setConfirmando] = useState<number | null>(null);
  const [eliminando, setEliminando] = useState<number | null>(null);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [autoPublicar, setAutoPublicar] = useState(true);
  const formularioRef = useRef<HTMLElement>(null);

  const cargarPublicadas = useCallback(async () => {
    try {
      const encontradas: Array<{ id: number; s: Sustentacion }> = [];
      for (let pagina = 1; pagina <= 10; pagina++) {
        const respuesta = await NoticiaService.getAllAdmin(pagina);
        for (const n of respuesta.data ?? []) {
          if (!esSeccionSustentaciones(n.categoria?.nombre)) continue;
          const s = sustentacionDeNoticia(n);
          if (s) encontradas.push({ id: n.id, s });
        }
        if (pagina >= (respuesta.meta?.last_page ?? 1)) break;
      }
      encontradas.sort((a, b) => new Date(a.s.fecha).getTime() - new Date(b.s.fecha).getTime());
      setPublicadas(encontradas);
    } catch (error) {
      console.error("No se pudo cargar la lista de sustentaciones:", error);
      showToast("No se pudo cargar la lista de sustentaciones publicadas.", "error");
    } finally {
      setCargandoLista(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    cargarPublicadas();
  }, [cargarPublicadas]);

  const eliminar = async (id: number) => {
    setEliminando(id);
    try {
      await NoticiaService.delete(id);
      setPublicadas((lista) => lista.filter((x) => x.id !== id));
      showToast("Sustentación eliminada. Dejará de verse en el sitio en unos minutos.", "success");
    } catch (error) {
      console.error("Error al eliminar sustentación:", error);
      showToast(`No se pudo eliminar: ${motivoDeError(error)}`, "error");
    } finally {
      setEliminando(null);
      setConfirmando(null);
    }
  };

  const cambiar = <K extends keyof Sustentacion>(k: K, v: Sustentacion[K]) =>
    setDatos((d) => (d ? { ...d, [k]: v } : d));

  const alElegirArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;

    setLeyendo(true);
    try {
      const form = new FormData();
      form.append("archivo", archivo);
      const res = await fetch("/api/sustentaciones/leer", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "No se pudo leer el documento.");
      const detectados: Sustentacion = { ...VACIA, ...json.datos };
      const faltan: string[] = json.faltantes ?? [];
      setEditandoId(null);

      // Con todos los datos detectados, el flyer se crea y se publica solo; después se puede editar
      if (autoPublicar && faltan.length === 0) {
        setLeyendo(false);
        const publicada = await guardar(detectados, null);
        if (!publicada) {
          setDatos(detectados);
          setFaltantes([]);
        }
        return;
      }

      setDatos(detectados);
      setFaltantes(faltan);
      showToast(
        faltan.length ? `Revisa lo que falta: ${faltan.join(", ")}.` : "Datos detectados. Revísalos y publica.",
        faltan.length ? "error" : "success"
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : "No se pudo leer el documento.", "error");
    } finally {
      setLeyendo(false);
    }
  };

  /** Abre una sustentación ya publicada para corregirla; al guardar se vuelve a generar el flyer. */
  const editar = (id: number, s: Sustentacion) => {
    setEditandoId(id);
    setDatos({ ...VACIA, ...s, accesitario: s.accesitario ?? "" });
    setFaltantes([]);
    setConfirmando(null);
    setTimeout(() => formularioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  /** Crea la publicación (idEditar = null) o actualiza una existente. Devuelve true si se guardó. */
  const guardar = async (d: Sustentacion, idEditar: number | null): Promise<boolean> => {
    let paso = "revisar si ya existe";
    const sinDatos = [
      !d.tesista && "tesista",
      !d.titulo && "título",
      !d.fecha && "fecha y hora",
      !d.programa && "programa",
      !d.resolucion && "resolución",
    ].filter(Boolean);
    if (sinDatos.length) {
      showToast(`Completa: ${sinDatos.join(", ")}.`, "error");
      return false;
    }

    setPublicando(true);
    try {
      // Evita publicar dos veces la misma resolución (al editar no aplica).
      if (idEditar === null) {
        const lista = await NoticiaService.getSustentacionesPublic();
        if (lista.some((n) => sustentacionDeNoticia(n)?.resolucion === d.resolucion)) {
          showToast("Esa resolución ya está publicada.", "error");
          return false;
        }
      }

      // Busca la sección "Sustentaciones" y la crea si no existe.
      paso = "buscar o crear la sección Sustentaciones";
      const categorias = await NoticiaService.getAllCategories();
      let seccion = categorias.find((c) => esSeccionSustentaciones(c.nombre));
      if (!seccion) {
        seccion = await NoticiaService.createCategory({
          nombre: SECCION_SUSTENTACIONES,
          descripcion: "Fechas y jurados de las sustentaciones de tesis.",
          estilo_visual: "blue",
          activo: true,
          orden: categorias.length + 1,
        });
      }

      const limpia: Sustentacion = {
        ...d,
        flyer: undefined,
        jurados: d.jurados.filter(Boolean),
        accesitario: d.accesitario || undefined,
      };

      paso = "guardar la noticia";
      const form = new FormData();
      form.append("titulo", tituloDeSustentacion(limpia));
      form.append("noticia_categoria_id", String(seccion.id));
      form.append("resumen", resumenDeSustentacion(limpia));
      form.append("contenido", contenidoDeSustentacion(limpia));
      form.append("autor_nombre", "Unidad de Posgrado");
      form.append("tiempo_lectura", "1");
      form.append("fecha_publicacion", new Date().toISOString().slice(0, 10));
      form.append("estado", "publicado");
      form.append("destacada", "0");

      // Flyer automático con los datos de la resolución: es la imagen de la publicación
      paso = "generar el flyer";
      const flyer = await fetch("/api/sustentaciones/flyer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(limpia),
      });
      if (!flyer.ok) throw new Error("No se pudo generar el flyer");
      form.append("imagen", await flyer.blob(), `flyer-sustentacion-${limpia.resolucion.replace(/\W+/g, "-")}.png`);

      paso = "guardar la noticia";
      if (idEditar === null) await NoticiaService.create(form);
      else await NoticiaService.update(idEditar, form);

      showToast(
        idEditar === null
          ? autoPublicar
            ? "¡Flyer creado y sustentación publicada! Si hay un error, puedes editarla abajo."
            : "¡Sustentación publicada!"
          : "Cambios guardados; el flyer se actualizó.",
        "success"
      );
      setDatos(null);
      setFaltantes([]);
      setEditandoId(null);
      cargarPublicadas();
      return true;
    } catch (error) {
      console.error(`Error al guardar sustentación (paso: ${paso}):`, error);
      showToast(`No se pudo guardar (al ${paso}): ${motivoDeError(error)}`, "error");
      return false;
    } finally {
      setPublicando(false);
    }
  };

  const publicar = () => {
    if (datos) void guardar(datos, editandoId);
  };

  return (
    <div className="page-shell-contained space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/portal" className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
          <ArrowLeft className="h-5 w-5 text-muted-foreground" />
        </Link>
        <div>
          <h2 className="text-2xl font-serif font-bold text-brand-950">Sustentaciones de tesis</h2>
          <p className="text-muted-foreground text-sm">
            Sube la resolución (PDF o Word): se detectan los datos, se crea el flyer y se publica en la web.
          </p>
        </div>
      </div>

      <label className="flex cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-dashed border-brand-200 bg-brand-50/40 p-10 text-center hover:border-brand-400">
        {leyendo ? (
          <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        ) : (
          <FileUp className="h-8 w-8 text-brand-600" />
        )}
        <span className="font-semibold text-brand-900">
          {leyendo ? "Leyendo el documento…" : "Elegir resolución (PDF o Word .docx)"}
        </span>
        <input type="file" accept=".pdf,.docx" className="sr-only" onChange={alElegirArchivo} disabled={leyendo} />
      </label>

      <label className="flex items-start gap-2 text-sm text-brand-900">
        <input type="checkbox" className="mt-0.5" checked={autoPublicar} onChange={(e) => setAutoPublicar(e.target.checked)} />
        <span>
          <strong>Publicar automáticamente</strong> al subir la resolución, si se detectan todos los datos. Después se puede
          editar en la lista de abajo.
        </span>
      </label>

      {datos && (
        <section ref={formularioRef} className="space-y-4 rounded-lg border border-brand-100 bg-white p-6">
          <h3 className="text-lg font-bold text-brand-950">
            {editandoId === null ? "Revisa antes de publicar" : "Editar sustentación publicada"}
          </h3>
          <VistaFlyer datos={datos} />
          {faltantes.length > 0 && (
            <p className="rounded-md bg-gold-50 p-3 text-sm text-gold-800">
              No se detectó: {faltantes.join(", ")}. Complétalo a mano.
            </p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm font-semibold">Tesista
              <input className={campo} value={datos.tesista} onChange={(e) => cambiar("tesista", e.target.value)} />
            </label>
            <label className="space-y-1 text-sm font-semibold">Resolución
              <input className={campo} value={datos.resolucion} onChange={(e) => cambiar("resolucion", e.target.value)} />
            </label>
            <label className="space-y-1 text-sm font-semibold md:col-span-2">Programa
              <input className={campo} value={datos.programa} onChange={(e) => cambiar("programa", e.target.value)} />
            </label>
            <label className="space-y-1 text-sm font-semibold">Grado que opta
              <input className={campo} value={datos.grado} onChange={(e) => cambiar("grado", e.target.value)} />
            </label>
            <label className="space-y-1 text-sm font-semibold">Fecha y hora (Huancayo)
              <input type="datetime-local" className={campo} value={aInput(datos.fecha)} onChange={(e) => cambiar("fecha", deInput(e.target.value))} />
            </label>
            <label className="space-y-1 text-sm font-semibold md:col-span-2">Título de la tesis
              <textarea rows={3} className={campo} value={datos.titulo} onChange={(e) => cambiar("titulo", e.target.value)} />
            </label>
            <label className="space-y-1 text-sm font-semibold md:col-span-2">Lugar
              <input className={campo} value={datos.lugar} onChange={(e) => cambiar("lugar", e.target.value)} />
            </label>
            <label className="space-y-1 text-sm font-semibold">Presidente
              <input className={campo} value={datos.presidente} onChange={(e) => cambiar("presidente", e.target.value)} />
            </label>
            <label className="space-y-1 text-sm font-semibold">Secretaria
              <input className={campo} value={datos.secretaria} onChange={(e) => cambiar("secretaria", e.target.value)} />
            </label>
            <label className="space-y-1 text-sm font-semibold md:col-span-2">Jurados (uno por línea)
              <textarea
                rows={3}
                className={campo}
                value={datos.jurados.join("\n")}
                onChange={(e) => cambiar("jurados", e.target.value.split("\n"))}
              />
            </label>
            <label className="space-y-1 text-sm font-semibold md:col-span-2">Accesitario
              <input className={campo} value={datos.accesitario ?? ""} onChange={(e) => cambiar("accesitario", e.target.value)} />
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => { setDatos(null); setFaltantes([]); setEditandoId(null); }}
              className="rounded-md border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={publicar}
              disabled={publicando}
              className="inline-flex items-center gap-2 rounded-md bg-brand-950 px-5 py-2 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60"
            >
              {publicando && <Loader2 className="h-4 w-4 animate-spin" />}
              {editandoId === null ? "Publicar sustentación" : "Guardar cambios"}
            </button>
          </div>
        </section>
      )}

      <section className="space-y-3 rounded-lg border border-brand-100 bg-white p-6">
        <h3 className="text-lg font-bold text-brand-950">Sustentaciones publicadas</h3>
        {cargandoLista ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Cargando…
          </p>
        ) : publicadas.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay sustentaciones publicadas.</p>
        ) : (
          <ul className="divide-y divide-brand-100">
            {publicadas.map(({ id, s }) => {
              const paso = new Date(s.fecha).getTime() < Date.now();
              return (
                <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-brand-950">{s.tesista}</p>
                    <p className="text-sm text-brand-700">
                      {fechaLarga(s.fecha)}, {hora(s.fecha)} h · {s.programa}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Resolución {s.resolucion}
                      {paso && " · ya pasó la fecha (no se muestra en el sitio)"}
                    </p>
                  </div>
                  {confirmando === id ? (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-red-700">¿Eliminar definitivamente?</span>
                      <button
                        type="button"
                        onClick={() => eliminar(id)}
                        disabled={eliminando === id}
                        className="inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 font-bold text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        {eliminando === id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Sí, eliminar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmando(null)}
                        className="rounded-md border border-brand-200 px-3 py-1.5 font-semibold text-brand-800 hover:bg-brand-50"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => editar(id, s)}
                        className="inline-flex items-center gap-1 rounded-md border border-brand-200 px-3 py-1.5 text-sm font-semibold text-brand-800 hover:bg-brand-50"
                      >
                        <Pencil className="h-4 w-4" /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmando(id)}
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" /> Eliminar
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
