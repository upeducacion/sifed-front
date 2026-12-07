import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { diaYMes, fechaLarga, hora, type Sustentacion } from "@/lib/sustentaciones";

export const runtime = "nodejs";


const leer = (archivo: string) => readFile(path.join(process.cwd(), "assets", archivo));
const dataUri = async (archivo: string) => `data:image/png;base64,${(await leer(archivo)).toString("base64")}`;

/** Flyer de una sustentación (1080×1350, formato vertical para redes). Solo usa datos que ya son públicos. */
export async function POST(request: Request) {
  const s = (await request.json().catch(() => null)) as Sustentacion | null;
  return generarFlyer(s);
}

/** GET ?d=<datos en base64url>: permite mostrar el flyer con una simple <img> (se guarda en caché). */
export async function GET(request: Request) {
  const d = new URL(request.url).searchParams.get("d");
  let s: Sustentacion | null = null;
  try {
    s = d ? (JSON.parse(Buffer.from(d, "base64url").toString("utf8")) as Sustentacion) : null;
  } catch {
    s = null;
  }
  const respuesta = await generarFlyer(s);
  if (respuesta.ok) respuesta.headers.set("Cache-Control", "public, max-age=86400, s-maxage=86400");
  return respuesta;
}

async function generarFlyer(s: Sustentacion | null) {
  if (!s?.tesista || !s?.fecha || !s?.titulo) {
    return new Response("Faltan datos de la sustentación", { status: 400 });
  }

  const [medio, negrita, escudo, logo] = await Promise.all([
    leer("fonts/jakarta-500.ttf"),
    leer("fonts/jakarta-800.ttf"),
    dataUri("escudo-uncp.png"),
    dataUri("logo-educacion.png"),
  ]);

  const { dia, mes } = diaYMes(s.fecha);
  const fecha = new Date(s.fecha);
  const diaSemana = new Intl.DateTimeFormat("es-PE", { weekday: "long", timeZone: "America/Lima" }).format(fecha);
  const mesLargo = new Intl.DateTimeFormat("es-PE", { month: "long", year: "numeric", timeZone: "America/Lima" }).format(fecha);
  const titulo = s.titulo.length > 190 ? `${s.titulo.slice(0, 187)}…` : s.titulo;
  const tamTitulo = titulo.length > 140 ? 40 : titulo.length > 90 ? 46 : 52;
  const lugar = s.lugar.charAt(0).toUpperCase() + s.lugar.slice(1);

  // Mismo lenguaje visual que los comunicados del sitio: azul noche, brillo turquesa, dorado y franja morada
  const AZUL = "#0b1f55";
  const TURQUESA = "#2bb5c0";
  const DORADO = "#f2a93b";
  const MORADO = "#3b2a8a";
  const SUAVE = "#b9c5e8";

  const caja = (color: string, rotulo: string, grande: string, detalle: string) => (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "30px 30px 34px", background: "rgba(255,255,255,0.07)", borderTop: `5px solid ${color}`, borderRadius: 14 }}>
      <div style={{ display: "flex", fontSize: 20, fontWeight: 800, color, letterSpacing: 2 }}>{rotulo}</div>
      <div style={{ display: "flex", fontSize: 50, fontWeight: 800, lineHeight: 1.1, marginTop: 12, whiteSpace: "nowrap" }}>{grande}</div>
      <div style={{ display: "flex", fontSize: 27, fontWeight: 500, color: SUAVE, marginTop: 12, lineHeight: 1.3 }}>{detalle}</div>
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: 1080,
          height: 1350,
          display: "flex",
          flexDirection: "column",
          fontFamily: "Jakarta",
          color: "#fff",
          backgroundColor: AZUL,
          backgroundImage: "radial-gradient(circle at 88% 14%, rgba(43,181,192,0.38), rgba(43,181,192,0) 42%), linear-gradient(180deg, #0c2260 0%, #0b1c4f 100%)",
        }}
      >
        {/* Cabecera con escudos, como en los comunicados */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "30px 64px 26px", borderTop: `5px solid ${DORADO}`, borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={escudo} height={92} alt="" />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 32, fontWeight: 800, letterSpacing: 4 }}>UNIDAD DE POSGRADO</div>
            <div style={{ display: "flex", fontSize: 20, fontWeight: 800, color: TURQUESA, letterSpacing: 5, marginTop: 4 }}>FACULTAD DE EDUCACIÓN</div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} height={92} alt="" style={{ borderRadius: 12 }} />
        </div>

        {/* Título */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "44px 64px 0" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", width: 60, height: 3, background: DORADO, marginRight: 18 }} />
              <div style={{ display: "flex", fontSize: 30, fontWeight: 800, color: DORADO, letterSpacing: 7 }}>SUSTENTACIÓN DE</div>
            </div>
            <div style={{ display: "flex", fontSize: 190, fontWeight: 800, lineHeight: 1, marginTop: 6 }}>TESIS</div>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 500, color: SUAVE, marginTop: 2 }}>{`Para optar el grado de ${s.grado}`}</div>
          </div>
          {/* Birrete de graduado con borla */}
          <svg width="250" height="210" viewBox="0 0 200 168" style={{ transform: "rotate(-8deg)" }}>
            <path d="M44 80 L44 118 C44 138 156 138 156 118 L156 80 L100 104 Z" fill="#4b3b9a" />
            <path d="M44 80 L100 104 L156 80 L156 90 L100 114 L44 90 Z" fill="#33257a" />
            <polygon points="100,10 196,50 100,92 4,50" fill="#f2a93b" />
            <polygon points="100,92 196,50 196,62 100,104 4,62 4,50" fill="#c7862a" />
            <polygon points="100,22 168,50 100,80 32,50" fill="#f7bd5f" />
            <circle cx="100" cy="51" r="6" fill="#c7862a" />
            <path d="M100 51 L172 58 L172 124" stroke="#f2a93b" strokeWidth="4" fill="none" />
            <rect x="164" y="118" width="16" height="34" rx="3" fill="#f2a93b" />
            <rect x="164" y="146" width="16" height="6" rx="2" fill="#c7862a" />
          </svg>
        </div>

        {/* Tesis y tesista */}
        <div style={{ display: "flex", flexDirection: "column", margin: "56px 64px 0", padding: "36px 42px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 18 }}>
          <div style={{ display: "flex", fontSize: tamTitulo, fontWeight: 800, lineHeight: 1.2 }}>{titulo}</div>
          <div style={{ display: "flex", fontSize: 36, fontWeight: 500, color: SUAVE, marginTop: 20 }}>{`Tesista: ${s.tesista}`}</div>
        </div>

        {/* Fecha y lugar */}
        <div style={{ display: "flex", margin: "40px 64px 0" }}>
          {caja(DORADO, "FECHA Y HORA", `${dia} ${mes} · ${hora(s.fecha)} h`, `${diaSemana.charAt(0).toUpperCase()}${diaSemana.slice(1)} ${dia} de ${mesLargo}`)}
          <div style={{ display: "flex", width: 24 }} />
          {caja(TURQUESA, "LUGAR", lugar.length > 40 ? "Sala de grados" : lugar, s.programa)}
        </div>

        <div style={{ display: "flex", flex: 1 }} />

        {/* Franja de contacto */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 40px", background: MORADO, fontSize: 21, fontWeight: 500 }}>
          <div style={{ display: "flex", color: DORADO, fontWeight: 800, letterSpacing: 3, marginRight: 22 }}>CONTÁCTANOS</div>
          <div style={{ display: "flex" }}>upgeducacion@uncp.edu.pe</div>
          <div style={{ display: "flex", margin: "0 16px", color: SUAVE }}>|</div>
          <div style={{ display: "flex" }}>949 260 658</div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
      fonts: [
        { name: "Jakarta", data: medio, weight: 500, style: "normal" },
        { name: "Jakarta", data: negrita, weight: 800, style: "normal" },
      ],
    },
  );
}
