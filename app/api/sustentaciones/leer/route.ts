import { NextRequest, NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import { AUTH_COOKIE_NAME } from "@/lib/auth-config";
import { camposFaltantes, leerResolucion } from "@/lib/sustentaciones-parser";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024;

/** Lee un PDF o Word de resolución y devuelve los datos detectados. No guarda nada. */
export async function POST(request: NextRequest) {
  if (!request.cookies.get(AUTH_COOKIE_NAME)?.value) {
    return NextResponse.json({ message: "Inicia sesión como administrador." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const archivo = form?.get("archivo");
  if (!(archivo instanceof File)) {
    return NextResponse.json({ message: "Falta el archivo." }, { status: 400 });
  }
  if (archivo.size > MAX_BYTES) {
    return NextResponse.json({ message: "El archivo supera los 10 MB." }, { status: 413 });
  }

  const nombre = archivo.name.toLowerCase();
  const bytes = new Uint8Array(await archivo.arrayBuffer());

  try {
    let texto = "";
    if (nombre.endsWith(".pdf")) {
      const pdf = await getDocumentProxy(bytes);
      texto = (await extractText(pdf, { mergePages: true })).text;
    } else if (nombre.endsWith(".docx")) {
      texto = (await mammoth.extractRawText({ buffer: Buffer.from(bytes) })).value;
    } else {
      return NextResponse.json(
        { message: "Formato no admitido. Sube un PDF o un Word (.docx)." },
        { status: 415 }
      );
    }

    if (texto.trim().length < 50) {
      return NextResponse.json(
        { message: "No se pudo leer texto del documento (¿es una imagen escaneada?)." },
        { status: 422 }
      );
    }

    const datos = leerResolucion(texto);
    return NextResponse.json({ datos, faltantes: camposFaltantes(datos) });
  } catch (error) {
    console.error("Error leyendo resolución:", error);
    return NextResponse.json({ message: "No se pudo leer el documento." }, { status: 500 });
  }
}
