// Lo que se ve en cada toma del estilo realista (el 2D se dibuja: nucleo/2d/). Una imagen generada a medida con IA
// (fal.ai FLUX u OpenAI gpt-image-1, centavos por imagen), o una foto o video propio del creador (toma.archivo).
// Sin clave, «modo prueba»: un fondo con el texto de la toma, para revisar tiempos y montaje.
// Cada archivo se guarda en imagenes/ con su huella: si nada cambia, no se vuelve a pedir ni a pagar.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ALTO, ANCHO, FUENTES, RAIZ, asegurar, enParalelo, ffmpeg, hayClave, leerJSON } from "./comun.mjs";

export const ESTILOS = leerJSON(join(RAIZ, "estilos", "estilos.json"));

// El prompt completo de una toma: el sujeto del video (para que todo se parezca), lo que se ve y el estilo.
export function promptDe(p, toma) {
  const est = ESTILOS[p.estilo] || ESTILOS.documental;
  return [toma.imagen, p.sujeto ? `Visual continuity: ${p.sujeto}` : "", "vertical 9:16 composition, main subject centered and large", est.sufijo].filter(Boolean).join(". ");
}

export function proveedor() {
  if (hayClave("FAL_KEY")) return "fal";
  if (hayClave("OPENAI_API_KEY")) return "openai";
  if (hayClave("PEXELS_KEY")) return "pexels";
  if (hayClave("PIXABAY_KEY")) return "pixabay";
  return "openverse"; // gratis, sin clave, Creative Commons
}
// La fuente de una toma: "ia" si hay clave de fal.ai u OpenAI; "stock" si hay clave de Pexels/Pixabay; «prueba» si no.
export function fuenteDe() {
  const p = proveedor();
  if (p === "fal" || p === "openai") return "ia";
  if (p === "pexels" || p === "pixabay" || p === "openverse") return "stock";
  return "prueba";
}

// Modo prueba: un degradado con el número de la toma y su descripción.
async function deMuestra(archivo, n, toma) {
  const palabras = String(toma.imagen).split(/\s+/), lineas = [];
  for (const w of palabras) { if (!lineas.length || (lineas.at(-1) + " " + w).length > 26) lineas.push(w); else lineas[lineas.length - 1] += " " + w; }
  const txt = archivo + ".txt";
  writeFileSync(txt, `TOMA ${n}\n\n${lineas.slice(0, 8).join("\n")}`);
  await ffmpeg(["-f", "lavfi", "-i", `gradients=s=${ANCHO}x${ALTO}:c0=0x3a2214:c1=0x0e0805:x0=200:y0=300:x1=900:y1=1700:d=1`, "-frames:v", "1",
    "-vf", `drawtext=fontfile=${join(FUENTES, "Poppins-Bold.ttf")}:textfile=${txt}:fontcolor=white@0.85:fontsize=54:x=(w-tw)/2:y=(h-th)/2:line_spacing=14`, archivo]);
  unlinkSync(txt);
}

// Consigue lo que falte de cada toma. Devuelve la lista de archivos por toma (.jpg o .mp4).
export async function hacerImagenes(dir, { calidad } = {}) {
  const p = leerJSON(join(dir, "proyecto.json")), di = asegurar(join(dir, "imagenes"));
  const pref = existsSync(join(RAIZ, "preferencias.json")) ? leerJSON(join(RAIZ, "preferencias.json")) : {};
  const tomas = p.escenas.flatMap((e) => e.tomas);
  const prov = proveedor(), cal = calidad || p.calidad || "normal";
  const fuentes = tomas.map((t) => (t.dibujo ? "2d" : fuenteDe(t, p, pref)));
  if (prov === "openverse") console.log("ℹ Usando Openverse (Creative Commons, sin clave). Las fotos son reales pero genéricas.");
  else if (fuentes.includes("prueba")) console.log("⚠ Sin clave de imágenes: imágenes de prueba.");
  const base = parseInt(createHash("sha1").update(p.titulo || "bv").digest("hex").slice(0, 6), 16);
  const archivos = await enParalelo(tomas, 3, async (toma, i) => {
    const n = i + 1, nn = String(n).padStart(2, "0"), fuente = fuentes[i];
    if (toma.dibujo) return null;                                    // una toma 2D: se dibuja, no se busca
    if (toma.archivo) return join(dir, toma.archivo);                // una foto o video propio del creador
    const prompt = promptDe(p, toma), semilla = toma.semilla ?? base + n;
    const clave = fuente === "ia" ? [prompt, semilla, prov, cal] : fuente === "stock" ? [prov, toma.imagen, semilla] : ["prueba", toma.imagen];
    const h = createHash("sha1").update(JSON.stringify(clave)).digest("hex").slice(0, 8);
    const hecho = readdirSync(di).find((x) => x.startsWith(`toma-${nn}-${h}.`));
    if (hecho) return join(di, hecho);
    // las versiones anteriores de esta toma se borran
    for (const viejo of readdirSync(di)) if (viejo.startsWith(`toma-${nn}-`)) unlinkSync(join(di, viejo));
    let f = join(di, `toma-${nn}-${h}.jpg`);
    if (fuente === "prueba") await deMuestra(f, n, toma);
    else if (fuente === "stock") await conStock(f, toma.imagen, semilla, prov);
    else writeFileSync(f, prov === "fal" ? await conFal(prompt, semilla, cal) : await conOpenAI(prompt, semilla, cal));
    console.log(`toma ${n}/${tomas.length} ✓ [${fuente}:${prov}] ${toma.imagen.slice(0, 60)}`);
    return f;
  });
  return archivos;
}

// ---------------------------------------------------------------- stock (Pexels / Pixabay) — gratis
// Extrae palabras clave del prompt en inglés, eliminando jerga fotográfica.
function palabrasClave(prompt) {
  const jerga = /\b(macro|close[-\s]?up|extreme|overhead|top[-\s]?down|backlit|side[-\s]?lit|front|rear|shot|view|photo|image|composition|style|lighting|natural|soft|warm|cool|dramatic|artistic|professional|focus|depth|bokeh|blur|sharp|centered|vertical|horizontal|split|single|showing|against|background|surface|setting|environment|scene|frame|angle|lens|perspective|bokeh|shallow|wide|aerial|high|low|rendered|illustrated|digital|rendered|3d|cgi|infographic|card|graphic|realistic|dark|light|golden|moody|cinematic|minimalist|flat|lay|overhead)\b/gi;
  return prompt.replace(jerga, " ").replace(/[^a-zA-Z\s]/g, " ").split(/\s+/).filter(w => w.length > 2).slice(0, 5).join(" ");
}

async function conPexels(consulta, semilla) {
  const q = encodeURIComponent(palabrasClave(consulta));
  const r = await fetch(`https://api.pexels.com/v1/search?query=${q}&orientation=portrait&per_page=15`, {
    headers: { Authorization: process.env.PEXELS_KEY }
  });
  if (!r.ok) throw new Error(`Pexels ${r.status}: ${await r.text()}`);
  const data = await r.json();
  if (!data.photos?.length) throw new Error(`Pexels: sin resultados para "${palabrasClave(consulta)}"`);
  const foto = data.photos[semilla % data.photos.length];
  const url = foto.src.portrait || foto.src.large2x || foto.src.large;
  return Buffer.from(await (await fetch(url)).arrayBuffer());
}

async function conPixabay(consulta, semilla) {
  const q = encodeURIComponent(palabrasClave(consulta));
  const r = await fetch(`https://pixabay.com/api/?key=${process.env.PIXABAY_KEY}&q=${q}&image_type=photo&orientation=vertical&per_page=15`);
  if (!r.ok) throw new Error(`Pixabay ${r.status}: ${await r.text()}`);
  const data = await r.json();
  if (!data.hits?.length) throw new Error(`Pixabay: sin resultados para "${palabrasClave(consulta)}"`);
  const foto = data.hits[semilla % data.hits.length];
  const url = foto.largeImageURL || foto.webformatURL;
  return Buffer.from(await (await fetch(url)).arrayBuffer());
}

async function conOpenverse(consulta, semilla) {
  const q = encodeURIComponent(palabrasClave(consulta));
  const r = await fetch(`https://api.openverse.org/v1/images/?q=${q}&aspect_ratio=tall&license_type=commercial,modification&page_size=15`);
  if (!r.ok) throw new Error(`Openverse ${r.status}: ${await r.text()}`);
  const data = await r.json();
  if (!data.results?.length) {
    // Si no hay resultados con esa consulta, intenta con sólo la primera palabra clave
    const q2 = encodeURIComponent(palabrasClave(consulta).split(" ")[0]);
    const r2 = await fetch(`https://api.openverse.org/v1/images/?q=${q2}&license_type=commercial,modification&page_size=15`);
    const data2 = await r2.json();
    if (!data2.results?.length) throw new Error(`Openverse: sin resultados para "${palabrasClave(consulta)}"`);
    const foto2 = data2.results[semilla % data2.results.length];
    return Buffer.from(await (await fetch(foto2.url)).arrayBuffer());
  }
  const foto = data.results[semilla % data.results.length];
  return Buffer.from(await (await fetch(foto.url)).arrayBuffer());
}

// Descarga la foto de stock, la recorta y escala a 1080×1920 (9:16) con ffmpeg.
async function conStock(archivo, promptToma, semilla, prov) {
  const buf = prov === "pexels" ? await conPexels(promptToma, semilla)
    : prov === "pixabay" ? await conPixabay(promptToma, semilla)
    : await conOpenverse(promptToma, semilla);
  const tmp = archivo + ".orig.jpg";
  writeFileSync(tmp, buf);
  // Escala al ancho manteniendo proporción, luego recorta centrado a 9:16.
  await ffmpeg(["-i", tmp, "-vf", `scale=${ANCHO}:-1,crop=${ANCHO}:${ALTO}:(iw-${ANCHO})/2:(ih-${ALTO})/2`, "-q:v", "3", archivo]);
  unlinkSync(tmp);
}

