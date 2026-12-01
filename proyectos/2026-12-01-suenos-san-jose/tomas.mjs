// Las tomas de «La noche que San José casi abandona a María» (16:9, estilo relato). Genera proyecto.json → escenas.
// node proyectos/2026-12-01-suenos-san-jose/tomas.mjs   (después: node barcada.mjs tomas <proyecto>)
// Una toma por frase (casi siempre): `f` es el número de frase donde empieza; los tiempos dentro de la toma van en
// segundos desde que empieza o como "frase:palabra". Solo con las piezas que ya existen en el relato.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const p = JSON.parse(readFileSync(join(DIR, "proyecto.json"), "utf8"));
const T = JSON.parse(readFileSync(join(DIR, "voz", "tiempos.json"), "utf8"));
const ini = (n) => (n === "fin" ? T.duracion : T.frases[n - 1].inicio);
const CANAL = "@dulcepatriarca";

// ---------------------------------------------------------------- personajes
const JOSE = { vestuario: "campesino", color: "#8a6a44", barba: "castaña", pelo: "#4a2e1a" };
const MARIA = { vestuario: "mujer", color: "#5a7ab8", pelo: "#3a2214" };
const JESUSNINO = { vestuario: "nino", color: "#e8dcc4" };
const HERODES = { vestuario: "rey" };
const VECINOS = [{ vestuario: "mujer", color: "#c8704a" }, { vestuario: "campesino", color: "#6a8a5a", barba: "gris" }, { vestuario: "mujer", color: "#8a5a7a" }, { vestuario: "campesino", color: "#a05a5a", barba: "oscura" }];
const TU = { vestuario: "campesino", barba: "no", color: "#5a6f9a", pelo: "#2a1a10" };   // quien mira el video
const MAMA = { vestuario: "mujer", color: "#b0587a", pelo: "#2a1a10" };

// ---------------------------------------------------------------- piezas y cámaras
const fig = (v, o = {}) => ({ pieza: "figura", ...(typeof v === "string" ? { vestuario: v } : v), x: 960, y: 480, escala: 1.6, entra: "aparece", dura: 0.8, ...o });
const medio = (v, o = {}) => fig(v, { y: 610, escala: 2.3, ...o });
const cerca = (v, o = {}) => fig(v, { y: 800, escala: 3.2, ...o });
const pz = (pieza, o = {}) => ({ pieza, x: 960, y: 540, entra: "aparece", dura: 0.8, ...o });
const arriba = (e) => ({ ...e, y: Math.max(e.y, 280) });
const globo = (texto, o = {}) => arriba(pz("globo", { texto, y: 280, tamano: 46, entra: "rebote", dura: 0.5, ...o }));
const dato = (o = {}) => arriba(pz("dato", { y: 860, tamano: 96, entra: "rebote", dura: 0.5, ...o }));
const doc = (titulo, lineas, o = {}) => pz("documento", { titulo, lineas, y: 560, escala: 0.95, ancho: 640, alto: 760, rot: -2, ...o });
const vela = (o = {}) => pz("vela", { x: 1460, y: 780, ...o });
const ORO = "#fff1c4", ROJO = "#ff7a5a";
const cam = (tipo, d, x = 960, y = 540) => ({
  quieto: [[0, { zoom: 1.02, x, y }]],
  acerca: [[0, { zoom: 1, x, y }], [d, { zoom: 1.12, x, y }]],
  aleja: [[0, { zoom: 1.14, x, y }], [d, { zoom: 1, x, y }]],
  izq: [[0, { zoom: 1.1, x: x + 90, y }], [d, { zoom: 1.1, x: x - 90, y }]],
  der: [[0, { zoom: 1.1, x: x - 90, y }], [d, { zoom: 1.1, x: x + 90, y }]],
  baja: [[0, { zoom: 1.12, x, y: y - 70 }], [d, { zoom: 1.12, x, y: y + 70 }]],
  sube: [[0, { zoom: 1.12, x, y: y + 70 }], [d, { zoom: 1.12, x, y: y - 70 }]],
}[tipo]);

// la casa de Nazaret de noche: la ventana con la luna, la chimenea casi apagada
const CASA = { ventana: 0.76, chimenea: 0.08 };
const casa = (els = [], cm = "acerca", f = CASA) => ({ fondo: "relato-casa", fondoOpts: f, cam: cm, els });
// José en su cama: despierto (preocupado) o dormido (ojos cerrados); el sueño, con el ángel y su luz
const cama = (o = {}) => [pz("cama", { x: 760, y: 820, escala: 1.1, color: "#6a5a3a", entra: "ninguna" }), fig(JOSE, { x: 820, y: 640, escala: 1.15, cara: "serena", pose: "esconde", ...o }), vela({ x: 1260, y: 800, escala: 0.8 })];
const sueno = (els = [], o = {}, cm = "acerca", en = 0.4) => casa([...cama({ brillo: 0.5, ...o }), pz("resplandor", { x: 1360, y: 440, radio: 520, opacidad: 0.35, capa: -1, en }), fig("angel", { x: 1360, y: 470, escala: 1.25, entra: "crece", en }), ...els], cm);
// el taller del carpintero: la casa con la chimenea encendida y el fuego del lado
const TALLER = { ventana: 0.8, chimenea: 0.14 };
const taller = (els = [], cm = "acerca") => casa([pz("caja", { x: 1380, y: 800, escala: 0.9, entra: "ninguna" }), ...els], cm, TALLER);
// Nazaret: el campo de Galilea (sin edificios: los que hay en el relato llevan cruz)
const pueblo = (els = [], cm = "der") => ({ fondo: "relato-campo", cam: cm, els });
const camino = (els = [], cm = "der") => ({ fondo: "relato-desierto", cam: cm, els });
const anda = (v, x0, x1, hasta, o = {}) => fig(v, { x: x0, y: 640, escala: 0.95, mueve: [[hasta, { x: x1, y: 640, escala: 0.95, rot: 0 }]], ...o });
// Belén de noche: la cueva con su luz cálida (la luz se enciende con el niño)
const cueva = (els = [], cm = "acerca", luz = 1) => ({ fondo: "relato-cueva", fondoOpts: { luz }, cam: cm, els });
const familia = (o = {}) => [fig(MARIA, { x: 820, y: 640, escala: 1.25, pose: "carga", cara: "serena", brillo: 0.6, ...o }), fig(JOSE, { x: 1140, y: 620, escala: 1.3, cara: "serena", brillo: 0.4, ...o })];
const palacio = (els = [], cm = "acerca") => ({ fondo: "relato-rojo", cam: cm, els });
// la imagen de San José dormido (la del papa Francisco): José de marfil en su cama, sobre el escritorio
const ESTATUA = { vestuario: "campesino", color: "#e2d6c0", barba: "castaña", pelo: "#a88a62" };
const estatua = (o = {}) => [pz("cama", { x: 900, y: 860, escala: 1.25, color: "#d8ccb4", entra: "ninguna" }), fig(ESTATUA, { x: 960, y: 650, escala: 1.3, cara: "serena", pose: "esconde", brillo: 0.3, ...o }), pz("resplandor", { x: 960, y: 520, radio: 560, opacidad: 0.18, capa: -1 })];
const cta = (n, a, b, el = []) => ({ f: n, fondo: "relato-noche", cam: "acerca", els: [pz("suscribir", { canal: CANAL, escala: 1.25, y: 520, entra: "rebote", params: { pulsa: [[a, 0], [b, 1]] } }), pz("resplandor", { y: 520, radio: 900, opacidad: 0.25, capa: -1 }), ...el] });
const biblia = (titulo, lineas, o = {}) => ({ fondo: "relato-madera", cam: "acerca", els: [doc(titulo, lineas, o), vela({ x: 1480 })] });
const numero = (n, x = 960) => dato({ texto: String(n), x, y: 300, tamano: 130, en: 0.3 });

// ---------------------------------------------------------------- las tomas
const tomas = [
  // ===== el gancho
  { f: 1, ...casa([...cama({ cara: "preocupada", pose: "esconde" }), dato({ texto: "Galilea", x: 520, y: 220, tamano: 72, en: "1:galilea" })]) },
  { f: 2, ...casa([cerca(JOSE, { cara: "preocupada" })]) },
  { f: 3, ...pueblo([fig(MARIA, { x: 960, y: 650, escala: 1.2, cara: "serena", brillo: 0.4 })], "acerca") },
  { f: 4, fondo: "relato-rojo", cam: "acerca", els: [medio(JOSE, { cara: "llora" })] },
  { f: 5, ...casa([fig(JOSE, { x: 900, y: 620, escala: 1.4, cara: "preocupada", pose: "esconde" })], "aleja") },
  { f: 6, fondo: "relato-noche", cam: "izq", els: [fig(JOSE, { x: 1300, y: 640, escala: 1.1, cara: "preocupada", mueve: [[4, { x: 700, y: 650, escala: 0.9, rot: 0 }]] }), globo("Sin escándalo", { x: 600, y: 300, tamano: 42, en: "6:escándalo" })] },
  { f: 7, fondo: "relato-noche", cam: "acerca", els: [pz("resplandor", { y: 420, radio: 500, opacidad: 0.2, capa: -1 }), globo("¿Y si no hubiera Navidad?", { y: 420, tamano: 56, halo: ROJO, en: "7:navidad" })] },
  { f: 8, fondo: "relato-atardecer", cam: "acerca", els: [fig(JOSE, { x: 760, y: 560, escala: 1.5, cara: "serena" }), fig(MARIA, { x: 1160, y: 570, escala: 1.45, cara: "serena", en: "8:maría" })] },
  { f: 9, ...casa([...cama(), pz("resplandor", { x: 1360, y: 440, radio: 520, opacidad: 0.35, capa: -1, en: "9:cambió" })]) },
  { f: 10, ...sueno([], {}, "aleja", 0.2) },
  { f: 11, fondo: "relato-sagrado", cam: "acerca", els: [dato({ valor: 4, unidad: "sueños", y: 540, tamano: 150, en: "11:cuatro", params: { valor: [["11:cuatro", 0], ["11:dios", 4]] } })] },
  { f: 12, fondo: "relato-sagrado", cam: "aleja", els: [...familia(), dato({ texto: "4 veces", y: 220, tamano: 72, en: "12:cuatro" })] },
  { f: 13, ...biblia("Mateo 1 y 2", ["El primer sueño", "El segundo sueño", "El tercer sueño", "El cuarto sueño"], { params: { progreso: [[0, 0], [5, 1]] } }) },
  { f: 14, fondo: "relato-noche", fondoOpts: { suelo: 700 }, cam: "acerca", els: [pz("fachada", { x: 960, y: 720, escala: 0.9, cupula: true, emblema: "llaves", luz: 1, figura: "papa", brazos: 0.3, entra: "ninguna" }), globo("San José dormido", { y: 300, tamano: 48, halo: ORO, en: "14:dormido" })] },
  cta(15, "15:suscríbete", "15:patriarca", [globo("San José y la fe", { x: 1500, y: 300, tamano: 40, en: "15:josé" })]),
  { f: 16, ...pueblo([], "acerca") },
  // ===== 1. Un carpintero de Nazaret
  { f: 17, ...pueblo([fig(VECINOS[0], { x: 520, y: 700, escala: 0.6 }), fig(VECINOS[1], { x: 1440, y: 710, escala: 0.6, en: 2 }), dato({ texto: "Nazaret", y: 220, tamano: 80, en: "17:nazaret" })]) },
  { f: 18, ...taller([fig(JOSE, { x: 820, y: 620, escala: 1.4, cara: "feliz" })]) },
  { f: 19, ...taller([fig(JOSE, { x: 760, y: 620, escala: 1.4, cara: "atenta" }), globo("Carpintero", { x: 1300, y: 300, tamano: 46, en: "19:carpintero" }), globo("Artesano", { x: 1300, y: 460, tamano: 46, halo: ORO, en: "19:artesano" })]) },
  { f: 20, ...taller([fig(JOSE, { x: 620, y: 620, escala: 1.3, cara: "feliz", brazos: 0.4 }), dato({ texto: "madera", x: 1200, y: 300, tamano: 60, en: "20:madera" }), dato({ texto: "piedra", x: 1500, y: 420, tamano: 60, en: "20:piedra" }), dato({ texto: "puertas", x: 1200, y: 540, tamano: 60, en: "20:puertas" })], "der") },
  { f: 21, ...biblia("José, hijo de David", ["Abraham", "…", "David", "…", "José"], { params: { progreso: [[0, 0], [4, 1]] } }) },
  { f: 22, fondo: "relato-piedra", cam: "aleja", els: [fig(HERODES, { x: 600, y: 560, escala: 1.2, opacidad: 0.35, cara: "serena" }), fig(JOSE, { x: 1180, y: 580, escala: 1.4, cara: "feliz", en: "22:josé" })] },
  { f: 23, ...pueblo([fig(JOSE, { x: 760, y: 650, escala: 1.1, cara: "feliz" }), fig(MARIA, { x: 1140, y: 660, escala: 1.05, cara: "feliz", en: "23:maría" })], "acerca") },
  { f: 24, fondo: "relato-atardecer", cam: "acerca", els: [fig(JOSE, { x: 780, y: 560, escala: 1.5, cara: "feliz" }), fig(MARIA, { x: 1140, y: 570, escala: 1.45, cara: "feliz" }), globo("Esposos", { y: 260, tamano: 52, halo: ORO, en: "24:esposos" })] },
  { f: 25, ...taller([fig(JOSE, { x: 820, y: 620, escala: 1.4, cara: "feliz", brillo: 0.4 }), pz("cama", { x: 1380, y: 840, escala: 0.6, color: "#6a7ab8", en: "25:casa" })], "der") },
  { f: 26, ...taller([fig(JOSE, { x: 960, y: 620, escala: 1.5, cara: "sorprendida" })]) },
  // ===== 2. El primer sueño
  { f: 27, ...pueblo([medio(MARIA, { cara: "serena", brillo: 0.6, y: 680 })], "acerca") },
  { f: 28, fondo: "relato-rojo", cam: "acerca", els: [cerca(JOSE, { cara: "preocupada" })] },
  { f: 29, ...casa([fig(JOSE, { y: 620, escala: 1.5, cara: "preocupada", pose: "esconde" })], "aleja") },
  { f: 30, ...pueblo([...VECINOS.map((v, i) => fig(v, { x: 460 + i * 330, y: 680, escala: 0.8, cara: "atenta", en: 0.3 + i * 0.4 })), globo("La ley", { y: 280, tamano: 48, halo: ROJO, en: "30:ley" })], "acerca") },
  { f: 31, fondo: "relato-rojo", cam: "acerca", els: [pz("senalar", { x: 1100, y: 520, escala: 1, rot: 0, en: "31:denunciarla" }), fig(MARIA, { x: 600, y: 580, escala: 1.4, cara: "preocupada" })] },
  { f: 32, fondo: "relato-rojo", cam: "aleja", els: [fig(MARIA, { y: 580, escala: 1.4, cara: "llora" }), ...VECINOS.map((v, i) => fig(v, { x: [300, 520, 1400, 1620][i], y: 640, escala: 0.9, cara: "atenta", opacidad: 0.6 }))] },
  { f: 33, ...biblia("Mateo 1, 19", ["José, su esposo,", "como era justo…"], { params: { progreso: [["33:biblia", 0], ["33:justo", 1]] } }) },
  { f: 34, ...biblia("Mateo 1, 19", ["…no quería exponerla,", "y resolvió dejarla", "en secreto."], { params: { progreso: [[0, 0], [4, 1]] } }) },
  { f: 35, ...casa([fig(JOSE, { x: 760, y: 620, escala: 1.4, cara: "preocupada" }), globo("Proteger a María", { x: 1300, y: 300, tamano: 46, halo: ORO, en: "35:proteger" })]) },
  { f: 36, ...casa([medio(JOSE, { cara: "serena", brillo: 0.3 })]) },
  { f: 37, ...casa([...cama({ cara: "preocupada" })], "acerca") },
  { f: 38, ...sueno([], {}, "acerca", "38:ángel") },
  { f: 39, ...sueno([globo("«José, hijo de David,", { x: 620, y: 300, tamano: 40, halo: ORO, en: "39:josé" }), globo("no tengas miedo»", { x: 620, y: 440, tamano: 40, halo: ORO, en: "39:miedo" })], {}, "acerca", 0) },
  { f: 40, fondo: "relato-sagrado", cam: "acerca", els: [fig("angel", { x: 760, y: 500, escala: 1.5 }), globo("«viene del Espíritu Santo»", { x: 1320, y: 420, tamano: 40, halo: ORO, en: "40:espíritu" })] },
  { f: 41, fondo: "relato-sagrado", cam: "aleja", els: [fig("angel", { x: 760, y: 500, escala: 1.5 }), globo("Jesús", { x: 1320, y: 460, tamano: 90, halo: ORO, en: "41:jesús" })] },
  { f: 42, fondo: "relato-sagrado", cam: "acerca", els: [globo("«Tú le pondrás el nombre»", { y: 480, tamano: 58, halo: ORO, en: "42:nombre" })] },
  { f: 43, ...biblia("El nombre", ["Lo ponía el padre"], { params: { progreso: [[0, 0], ["43:padre", 1]] } }) },
  { f: 44, fondo: "relato-sagrado", cam: "acerca", els: [fig(JOSE, { x: 960, y: 560, escala: 1.6, cara: "serena", brillo: 0.6 }), globo("Papá", { x: 1400, y: 300, tamano: 64, halo: ORO, en: "44:papá" })] },
  { f: 45, ...casa([...cama({ cara: "atenta" })], "aleja") },
  { f: 46, ...casa([medio(JOSE, { cara: "serena" }), globo("…", { x: 1350, y: 300, tamano: 70, en: "46:nada" })]) },
  { f: 47, ...pueblo([fig(JOSE, { x: 820, y: 650, escala: 1.15, cara: "feliz", brillo: 0.4 }), fig(MARIA, { x: 1120, y: 660, escala: 1.1, cara: "feliz", brillo: 0.4, en: "47:recibió" })], "acerca") },
  { f: 48, fondo: "relato-sagrado", cam: "aleja", els: [dato({ texto: "Sueño 1 ✓", y: 540, tamano: 110, en: "48:primer" })] },
  // ===== 3. Ciento cuarenta y cinco kilómetros
  { f: 49, ...casa([fig(MARIA, { x: 820, y: 620, escala: 1.4, cara: "serena", brillo: 0.5 }), fig(JOSE, { x: 1180, y: 610, escala: 1.4, cara: "feliz" })], "acerca", { ventana: 0.76, chimenea: 0.14 }) },
  { f: 50, fondo: "relato-piedra", cam: "acerca", els: [doc("Edicto del emperador", ["Que se empadronen", "todos los habitantes"], { x: 960, params: { progreso: [["50:orden", 0], ["50:censo", 1]] } })] },
  { f: 51, ...pueblo([fig(JOSE, { x: 820, y: 650, escala: 1.15, cara: "atenta" }), fig(MARIA, { x: 1120, y: 660, escala: 1.1, cara: "serena" }), globo("A la ciudad de su familia", { y: 280, tamano: 44, en: "51:ciudad" })], "acerca") },
  { f: 52, fondo: "relato-noche", cam: "acerca", els: [pz("resplandor", { y: 480, radio: 600, opacidad: 0.2, capa: -1 }), dato({ texto: "Belén", y: 460, tamano: 130, en: "52:belén" }), globo("la ciudad de David", { y: 720, tamano: 44, halo: ORO, en: "52:david" })] },
  { f: 53, ...camino([fig(JOSE, { x: 760, y: 620, escala: 1.3, cara: "preocupada" }), fig(MARIA, { x: 1060, y: 630, escala: 1.25, cara: "serena" })], "aleja") },
  { f: 54, fondo: "relato-pergamino", cam: "acerca", els: [globo("Nazaret", { x: 420, y: 360, tamano: 52, en: 0.3 }), globo("Belén", { x: 1500, y: 360, tamano: 52, halo: ORO, en: "54:jordán" }), dato({ valor: 145, unidad: "km", y: 640, tamano: 150, en: "54:ciento", params: { valor: [["54:ciento", 0], ["54:kilómetros", 145]] } })] },
  { f: 55, ...camino([anda(JOSE, 300, 1100, 6), anda(MARIA, 180, 980, 6, { cara: "serena" }), dato({ texto: "≈ 3 maratones", x: 1450, y: 260, tamano: 72, en: "55:maratones" })]) },
  { f: 56, ...camino([fig(MARIA, { x: 820, y: 620, escala: 1.3, cara: "preocupada" }), fig(JOSE, { x: 1120, y: 610, escala: 1.3, cara: "atenta" }), dato({ texto: "9 meses", x: 1500, y: 260, tamano: 80, en: "56:nueve" })], "acerca") },
  { f: 57, fondo: "relato-noche", cam: "der", els: [vela({ x: 960, y: 780, escala: 1 }), fig(MARIA, { x: 760, y: 640, escala: 1.1, cara: "serena" }), fig(JOSE, { x: 1160, y: 630, escala: 1.15, cara: "preocupada" }), dato({ texto: "≈ 1 semana", y: 220, tamano: 76, en: "57:semana" })] },
  { f: 58, fondo: "relato-noche", fondoOpts: { suelo: 700 }, cam: "acerca", els: [...[400, 1520].map((x) => vela({ x, y: 760, escala: 0.8 })), fig(MARIA, { x: 860, y: 680, escala: 0.95, cara: "preocupada" }), fig(JOSE, { x: 1060, y: 670, escala: 1, cara: "atenta" }), dato({ texto: "Belén", y: 220, tamano: 80, en: "58:belén" })] },
  { f: 59, fondo: "relato-noche", cam: "aleja", els: [globo("Nada.", { y: 480, tamano: 90, halo: ROJO, en: 0.1 })] },
  { f: 60, fondo: "relato-puerta", cam: "acerca", els: [globo("No había lugar para ellos", { y: 300, tamano: 52, halo: ROJO, en: "60:lugar" })] },
  { f: 61, fondo: "relato-puerta", cam: "acerca", els: [medio(JOSE, { cara: "preocupada", y: 700 })] },
  { f: 62, fondo: "relato-puerta", cam: "aleja", els: [fig(JOSE, { x: 960, y: 640, escala: 1.4, cara: "preocupada", pose: "senala" }), globo("Un techo", { x: 1450, y: 300, tamano: 48, en: "62:techo" })] },
  { f: 63, fondo: "relato-puerta", cam: "der", els: [fig(JOSE, { x: 760, y: 640, escala: 1.3, cara: "atenta", brazos: 0.6 }), fig(MARIA, { x: 420, y: 660, escala: 1.1, cara: "preocupada" }), globo("No hay lugar", { x: 1300, y: 300, tamano: 44, halo: ROJO, en: "63:lugar" })] },
  { f: 64, ...cueva([...familia(), pz("oveja", { x: 1500, y: 770, escala: 0.45, mira: "izquierda", en: "64:pesebre" })], "acerca") },
  { f: 65, ...cueva([pz("oveja", { x: 700, y: 760, escala: 0.6, mira: "derecha" }), pz("oveja", { x: 1250, y: 770, escala: 0.55, mira: "izquierda", en: 1.5 }), globo("Pesebre: donde comen los animales", { y: 280, tamano: 42, en: "65:pesebre" })], "aleja") },
  { f: 66, ...cueva([fig(MARIA, { x: 860, y: 640, escala: 1.4, pose: "carga", cara: "serena", brillo: 0.7 }), fig(JOSE, { x: 1220, y: 620, escala: 1.45, cara: "serena", brillo: 0.5, en: "66:josé" }), pz("resplandor", { x: 880, y: 560, radio: 400, opacidad: 0.3, capa: -1 })], "acerca") },
  { f: 67, fondo: "relato-noche", fondoOpts: { suelo: 760 }, cam: "aleja", els: [pz("multitud", { x: 960, y: 700, ancho: 2300, alto: 380, luces: 0.9, densidad: 0.7, entra: "ninguna" }), dato({ texto: "Diciembre", y: 260, tamano: 80, en: "67:diciembre" })] },
  { f: 68, fondo: "relato-noche", fondoOpts: { suelo: 760 }, cam: "der", els: [...[460, 820, 1180, 1540].map((x, i) => vela({ x, y: 820, en: 0.5 + i * 0.4 })), fig(JOSE, { x: 860, y: 640, escala: 1.1, cara: "atenta" }), fig(MARIA, { x: 1080, y: 650, escala: 1.05, cara: "serena" }), pz("globos", { y: 260, ancho: 1500, alto: 300, textos: ["¡Posada!", "En el nombre del cielo", "¡Posada!", "Pidiendo posada", "¡Posada!", "16 al 24"], tamano: 34, desde: [0, 300], params: { progreso: [["68:posadas", 0], ["68:posada", 1]] } })] },
  { f: 69, fondo: "relato-noche", cam: "acerca", els: [pz("iglesia", { x: 960, y: 760, escala: 1, luz: 1, entra: "ninguna" }), dato({ texto: "Acolman · 1587", y: 220, tamano: 72, en: "69:acolman" })] },
  { f: 70, fondo: "relato-sagrado", cam: "aleja", els: [dato({ valor: 400, unidad: "años", y: 540, tamano: 130, en: "70:cuatrocientos", params: { valor: [["70:más", 0], ["70:años", 400]] } }), globo("pidiendo posada con José", { y: 820, tamano: 42, halo: ORO, en: "70:posada" })] },
  { f: 71, ...cueva([...familia()], "aleja", 0.6) },
  // ===== 4. El segundo sueño: huir de noche
  { f: 72, fondo: "relato-piedra", cam: "acerca", els: [fig(HERODES, { y: 560, escala: 1.6, cara: "preocupada" }), dato({ texto: "Herodes", x: 1450, y: 280, tamano: 72, en: "72:herodes" })] },
  { f: 73, ...palacio([medio(HERODES, { cara: "sorprendida" }), globo("¿Un rey en Belén?", { x: 1400, y: 300, tamano: 44, halo: ROJO, en: "73:rey" })]) },
  { f: 74, ...palacio([fig(HERODES, { x: 760, y: 560, escala: 1.5, pose: "senala", cara: "preocupada" }), ...[1240, 1460, 1680].map((x, i) => fig("soldado", { x, y: 620, escala: 1.1, en: "74:matarlo" }))], "aleja") },
  { f: 75, ...casa([...cama(), pz("oveja", { x: 300, y: 860, escala: 0.4, mira: "derecha" })]) },
  { f: 76, ...sueno([], {}, "acerca", "76:ángel") },
  { f: 77, ...sueno([globo("«Levántate…", { x: 600, y: 300, tamano: 42, halo: ROJO, en: "77:levántate" }), globo("huye a Egipto»", { x: 600, y: 440, tamano: 48, halo: ROJO, en: "77:egipto" })], {}, "acerca", 0) },
  { f: 78, fondo: "relato-rojo", cam: "acerca", els: [fig("angel", { x: 760, y: 500, escala: 1.4 }), globo("«…para matarlo»", { x: 1320, y: 440, tamano: 48, halo: ROJO, en: "78:matarlo" })] },
  { f: 79, ...biblia("Mateo 2, 14", ["José se levantó,", "tomó de noche al niño", "y a su madre,", "y se fue a Egipto."], { params: { progreso: [[0, 0], ["79:después", 0.3]] } }) },
  { f: 80, ...biblia("Mateo 2, 14", ["José se levantó,", "tomó de noche al niño", "y a su madre,", "y se fue a Egipto."], { params: { progreso: [[0, 0.3], ["80:egipto", 1]] } }) },
  { f: 81, fondo: "relato-noche", cam: "acerca", els: [globo("De noche.", { y: 480, tamano: 90, halo: ROJO, en: 0.1 })] },
  { f: 82, ...casa([...cama({ cara: "atenta" }), globo("¿Mañana?", { x: 1350, y: 320, tamano: 44, en: "82:mañana" })], "aleja") },
  { f: 83, ...casa([fig(JOSE, { x: 800, y: 620, escala: 1.4, cara: "atenta", brazos: 0.3 }), fig(MARIA, { x: 1160, y: 630, escala: 1.35, pose: "carga", cara: "preocupada", en: "83:camino" })]) },
  { f: 84, fondo: "relato-noche", cam: "der", els: [anda(JOSE, 500, 1200, 7, { escala: 1.05 }), anda(MARIA, 360, 1060, 7, { pose: "carga", cara: "serena", escala: 1 })] },
  { f: 85, ...camino([anda(JOSE, 400, 1300, 7), anda(MARIA, 260, 1160, 7, { pose: "carga" }), dato({ texto: "Egipto", x: 1500, y: 240, tamano: 76, en: "85:país" })]) },
  { f: 86, ...camino([medio(JOSE, { cara: "atenta", brillo: 0.4 }), globo("Migrante", { x: 1450, y: 300, tamano: 52, halo: ORO, en: "86:migrante" })], "acerca") },
  { f: 87, ...camino([fig(JOSE, { x: 820, y: 620, escala: 1.3, cara: "serena" }), fig(MARIA, { x: 1100, y: 630, escala: 1.25, pose: "carga", cara: "serena" })], "aleja") },
  { f: 88, ...palacio([fig(HERODES, { x: 960, y: 560, escala: 1.6, pose: "senala", cara: "preocupada" })]) },
  { f: 89, fondo: "relato-noche", cam: "acerca", els: [...[600, 960, 1320].map((x, i) => vela({ x, y: 760, en: i * 0.6 })), fig(VECINOS[0], { x: 780, y: 600, escala: 1.2, cara: "llora" }), fig(VECINOS[2], { x: 1140, y: 600, escala: 1.2, cara: "llora" })] },
  { f: 90, fondo: "relato-sagrado", cam: "acerca", els: [...familia(), globo("A salvo", { y: 260, tamano: 56, halo: ORO, en: "90:salvo" })] },
  { f: 91, fondo: "relato-sagrado", cam: "aleja", els: [dato({ texto: "Sueño 2 ✓", y: 540, tamano: 110, en: "91:segundo" })] },
  // ===== 5. El tercero y el cuarto
  { f: 92, ...camino([fig(MARIA, { x: 800, y: 630, escala: 1.25, pose: "carga", cara: "serena" }), fig(JOSE, { x: 1100, y: 620, escala: 1.3, cara: "serena" }), pz("reloj", { x: 1550, y: 300, escala: 0.6, en: "92:tiempo" })], "der") },
  { f: 93, fondo: "relato-piedra", cam: "aleja", els: [pz("documento", { titulo: "Herodes", lineas: ["ha muerto"], y: 560, escala: 0.8, ancho: 640, alto: 760, rot: -2, trazo: "cruz", params: { progreso: [[0, 0], ["93:muere", 1]] } })] },
  { f: 94, ...sueno([dato({ texto: "Sueño 3", x: 520, y: 240, tamano: 72, en: "94:tercer" })], {}, "acerca", "94:tercer") },
  { f: 95, ...sueno([globo("«Vuelve a la tierra de Israel»", { x: 620, y: 300, tamano: 40, halo: ORO, en: "95:vuelve" })], {}, "acerca", 0) },
  { f: 96, ...camino([anda(JOSE, 1500, 700, 5, { cara: "feliz" }), anda({ ...JESUSNINO }, 1660, 860, 5, { escala: 0.8 }), anda(MARIA, 1800, 1000, 5, { cara: "feliz" })], "izq") },
  { f: 97, ...camino([fig(JOSE, { y: 620, escala: 1.4, cara: "atenta" })], "acerca") },
  { f: 98, fondo: "relato-rojo", cam: "acerca", els: [fig({ vestuario: "rey", color: "#7a2a3a" }, { y: 560, escala: 1.5, cara: "preocupada" }), dato({ texto: "Arquelao", x: 1450, y: 280, tamano: 70, en: "98:arquelao" }), globo("hijo de Herodes", { x: 1450, y: 480, tamano: 38, en: "98:hijo" })] },
  { f: 99, ...camino([medio(JOSE, { cara: "preocupada" }), globo("Miedo", { x: 1450, y: 300, tamano: 60, halo: ROJO, en: "99:miedo" })], "acerca") },
  { f: 100, ...camino([cerca(JOSE, { cara: "preocupada" })], "aleja") },
  { f: 101, fondo: "relato-noche", cam: "acerca", els: [fig(JOSE, { x: 760, y: 600, escala: 1.4, cara: "preocupada", pose: "esconde" }), fig(TU, { x: 1200, y: 610, escala: 1.3, cara: "preocupada", en: "101:papá", opacidad: 0.8 })] },
  { f: 102, fondo: "relato-sagrado", cam: "acerca", els: [fig(JOSE, { y: 580, escala: 1.5, cara: "serena", brillo: 0.6 }), pz("resplandor", { y: 400, radio: 600, opacidad: 0.3, capa: -1, en: "102:habla" })] },
  { f: 103, ...sueno([dato({ texto: "Sueño 4", x: 520, y: 240, tamano: 72, en: "103:cuarto" })], {}, "acerca", 0.2) },
  { f: 104, ...sueno([globo("«No vayas a Judea»", { x: 600, y: 320, tamano: 46, halo: ORO, en: "104:judea" })], {}, "aleja", 0) },
  { f: 105, ...pueblo([anda(JOSE, 1500, 820, 5, { cara: "feliz" }), anda(JESUSNINO, 1660, 980, 5, { escala: 0.8 }), anda(MARIA, 1800, 1120, 5, { cara: "feliz" }), dato({ texto: "Nazaret", y: 220, tamano: 80, en: "105:nazaret" })], "izq") },
  { f: 106, ...taller([fig(JOSE, { x: 760, y: 620, escala: 1.4, cara: "feliz" }), fig(JESUSNINO, { x: 1100, y: 680, escala: 1.2, cara: "feliz", en: "106:jesús" })]) },
  { f: 107, ...taller([fig(JOSE, { x: 760, y: 620, escala: 1.4, cara: "feliz", pose: "senala" }), fig(JESUSNINO, { x: 1100, y: 680, escala: 1.2, cara: "atenta" }), globo("trabajar", { x: 1450, y: 280, tamano: 40, en: "107:trabajar" }), globo("rezar", { x: 1450, y: 400, tamano: 40, en: "107:rezar" }), globo("ser hombre", { x: 1450, y: 520, tamano: 40, halo: ORO, en: "107:hombre" })], "der") },
  { f: 108, fondo: "relato-sagrado", cam: "aleja", els: [...[1, 2, 3, 4].map((n, i) => dato({ texto: `Sueño ${n} ✓`, x: 420 + i * 360, y: 540, tamano: 56, en: 0.4 + i * 0.9 }))] },
  // ===== 6. El hombre que no dijo ni una palabra
  { f: 109, fondo: "relato-noche", cam: "acerca", els: [pz("lupa", { y: 520, escala: 1.3 })] },
  { f: 110, fondo: "relato-madera", cam: "der", els: [doc("Mateo", [""], { x: 380, escala: 0.55, rot: -6 }), doc("Marcos", [""], { x: 760, escala: 0.55, rot: 2, en: 0.6 }), doc("Lucas", [""], { x: 1140, escala: 0.55, rot: -3, en: 1.2 }), doc("Juan", [""], { x: 1520, escala: 0.55, rot: 5, en: 1.8 })] },
  { f: 111, fondo: "relato-madera", cam: "acerca", els: [doc("José…", ["José se levantó", "José tomó al niño", "José hizo", "José tuvo miedo"], { x: 760, params: { progreso: [[0, 0], [3, 1]] } }), pz("lupa", { x: 1350, y: 480, escala: 1 })] },
  { f: 112, fondo: "relato-noche", cam: "acerca", els: [globo("« »", { y: 460, tamano: 120, en: "112:palabra" })] },
  { f: 113, fondo: "relato-noche", cam: "aleja", els: [dato({ valor: 0, unidad: "palabras", y: 540, tamano: 140, en: 0 })] },
  { f: 114, fondo: "relato-noche", fondoOpts: { suelo: 700 }, cam: "acerca", els: [pz("fachada", { x: 960, y: 720, escala: 0.9, cupula: true, emblema: "llaves", luz: 1, figura: "papa", brazos: 0.3, entra: "ninguna" }), globo("«Ni una sola palabra suya»", { y: 280, tamano: 44, halo: ORO, en: "114:sola" })] },
  { f: 115, fondo: "relato-sagrado", cam: "der", els: [fig(MARIA, { x: 520, y: 600, escala: 1.2, cara: "serena", en: "115:maría" }), fig(JESUSNINO, { x: 860, y: 660, escala: 1.1, cara: "feliz", en: "115:jesús" }), fig(JOSE, { x: 1260, y: 580, escala: 1.4, cara: "serena", brillo: 0.4 }), globo("…", { x: 1500, y: 280, tamano: 70, en: "115:nunca" })] },
  { f: 116, ...taller([fig(JOSE, { y: 620, escala: 1.5, cara: "atenta", brazos: 0.4 })]) },
  { f: 117, ...casa([...cama({ cara: "atenta" })], "aleja") },
  { f: 118, ...biblia("Con corazón de padre", ["Patris corde", "8 de diciembre de 2020"], { params: { progreso: [[0, 0], ["118:carta", 1]] }, trazo: "cruz" }) },
  { f: 119, fondo: "relato-sagrado", cam: "aleja", els: [fig(JOSE, { y: 560, escala: 1.4, cara: "serena", brillo: 0.6 }), globo("Padre amado", { x: 460, y: 300, tamano: 40, halo: ORO, en: "119:amado" }), globo("Padre en la ternura", { x: 1460, y: 360, tamano: 40, halo: ORO, en: "119:ternura" }), globo("Padre valiente", { x: 520, y: 700, tamano: 40, halo: ORO, en: "119:valiente" })] },
  { f: 120, fondo: "relato-noche", cam: "acerca", els: [fig("silueta", { y: 580, escala: 1.6 }), globo("Padre en la sombra", { y: 280, tamano: 56, halo: ORO, en: "120:sombra" })] },
  { f: 121, fondo: "relato-sagrado", cam: "acerca", els: [fig(JESUSNINO, { x: 960, y: 620, escala: 1.5, cara: "feliz", brillo: 0.6 }), fig(JOSE, { x: 1360, y: 560, escala: 1.3, cara: "serena", opacidad: 0.75 })] },
  { f: 122, fondo: "relato-casa", fondoOpts: { ventana: 0.76, chimenea: 0.14 }, cam: "aleja", els: [fig(JESUSNINO, { x: 860, y: 680, escala: 1.2, cara: "feliz" }), fig(JOSE, { x: 1180, y: 600, escala: 1.4, cara: "serena", brillo: 0.4 }), fig(TU, { x: 400, y: 620, escala: 1.1, cara: "serena", opacidad: 0.7, en: "122:papás" })] },
  // ===== 7. El San José dormido
  { f: 123, fondo: "relato-noche", cam: "acerca", els: [globo("Lo que te prometí", { y: 460, tamano: 60, halo: ORO, en: "123:prometí" })] },
  { f: 124, fondo: "relato-noche", fondoOpts: { suelo: 760 }, cam: "aleja", els: [pz("multitud", { x: 960, y: 700, ancho: 2300, alto: 380, luces: 0.8, densidad: 0.7, entra: "ninguna" }), fig("papa", { x: 960, y: 560, escala: 0.8 }), dato({ texto: "Manila · 2015", y: 220, tamano: 76, en: "124:filipinas" })] },
  { f: 125, fondo: "relato-madera", cam: "acerca", els: [...estatua(), globo("San José dormido", { y: 280, tamano: 48, halo: ORO, en: "125:dormido" })] },
  { f: 126, fondo: "relato-madera", cam: "acerca", els: [doc("Mi problema", ["…"], { x: 960, escala: 0.8, params: { progreso: [[0, 0], [4, 1]] } })] },
  { f: 127, fondo: "relato-madera", cam: "aleja", els: [...estatua(), doc("", ["…"], { x: 1160, y: 900, escala: 0.3, ancho: 640, alto: 380, rot: 6, en: "127:debajo" })] },
  { f: 128, fondo: "relato-sagrado", cam: "acerca", els: [globo("Para que San José lo soñara", { y: 460, tamano: 52, halo: ORO, en: "128:soñara" })] },
  { f: 129, fondo: "relato-sagrado", cam: "aleja", els: [fig(JOSE, { y: 560, escala: 1.5, pose: "reza", cara: "serena", brillo: 0.7 })] },
  { f: 130, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [pz("cama", { x: 760, y: 820, escala: 1.1, color: "#6a5a3a", entra: "ninguna" }), fig({ vestuario: "campesino", barba: "gris", color: "#5a6f9a" }, { x: 820, y: 640, escala: 1.15, cara: "serena", pose: "esconde" }), doc("", ["Papá: …"], { x: 1200, y: 760, escala: 0.3, ancho: 640, alto: 380, rot: 8, en: "130:nota" })] },
  { f: 131, ...casa([...cama()], "aleja") },
  { f: 132, ...sueno([], {}, "acerca", "132:dormido") },
  { f: 133, fondo: "relato-madera", cam: "der", els: [...[420, 960, 1500].map((x, i) => [pz("cama", { x: x - 40, y: 820, escala: 0.75, color: "#d8ccb4", entra: "ninguna", en: 0.3 + i * 0.6 }), fig(ESTATUA, { x: x, y: 690, escala: 0.8, cara: "serena", pose: "esconde", en: 0.3 + i * 0.6 })]).flat(), globo("famosísimas", { y: 280, tamano: 48, en: "133:famosísimas" })] },
  // ===== 8. Lo que nos deja
  { f: 134, fondo: "relato-atardecer", cam: "acerca", els: [pz("resplandor", { y: 560, radio: 600, opacidad: 0.25, capa: -1 }), globo("¿Qué nos deja?", { y: 520, tamano: 64, halo: ORO, en: 0.3 })] },
  { f: 135, ...cueva([numero(1, 460), ...familia()], "acerca") },
  { f: 136, fondo: "relato-sagrado", cam: "acerca", els: [fig(JOSE, { y: 580, escala: 1.5, cara: "serena", pose: "reza", brillo: 0.6 }), globo("Confió", { x: 1450, y: 300, tamano: 60, halo: ORO, en: "136:confió" })] },
  { f: 137, ...camino([numero(2, 460), fig(JOSE, { x: 1000, y: 620, escala: 1.4, cara: "preocupada" })], "acerca") },
  { f: 138, ...camino([fig(JOSE, { x: 1000, y: 620, escala: 1.4, cara: "atenta", brazos: 0.5, params: { brillo: [["138:aun", 0], ["138:levantó", 0.7]] } })], "aleja") },
  { f: 139, fondo: "relato-noche", cam: "acerca", els: [numero(3, 460), fig("silueta", { x: 1060, y: 580, escala: 1.5 })] },
  { f: 140, fondo: "relato-casa", fondoOpts: { ventana: 0.76, chimenea: 0.14 }, cam: "der", els: [fig(TU, { x: 620, y: 610, escala: 1.3, cara: "serena", en: "140:papá" }), fig(MAMA, { x: 960, y: 620, escala: 1.25, cara: "serena", en: "140:mamá" }), fig("nino", { x: 1280, y: 680, escala: 1.1, cara: "feliz", en: "140:familia" })] },
  { f: 141, fondo: "relato-sagrado", cam: "acerca", els: [fig(JOSE, { x: 760, y: 560, escala: 1.4, cara: "serena", brillo: 0.6 }), fig(TU, { x: 1160, y: 580, escala: 1.3, cara: "serena", en: "141:entiende" })] },
  { f: 142, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [pz("cama", { x: 760, y: 820, escala: 1.1, color: "#4a5a8a", entra: "ninguna" }), fig(TU, { x: 820, y: 640, escala: 1.15, cara: "preocupada", pose: "esconde" }), vela({ x: 1260, y: 800, escala: 0.8 })] },
  { f: 143, fondo: "relato-madera", cam: "acerca", els: [...estatua(), vela({ x: 1480 })] },
  { f: 144, fondo: "relato-madera", cam: "acerca", els: [doc("Mi petición", ["San José…"], { params: { progreso: [[0, 0], [4, 1]] } }), vela({ x: 1480 })] },
  { f: 145, fondo: "relato-noche", cam: "acerca", els: [pz("globos", { y: 380, ancho: 1500, alto: 520, textos: Array(14).fill("Amén"), tamano: 38, desde: [0, 400], params: { progreso: [["145:comunidad", 0], ["145:ti", 1]] } }), pz("multitud", { x: 960, y: 760, ancho: 2300, alto: 320, luces: 0.6, densidad: 0.6, entra: "ninguna" })] },
  // ===== el cierre
  cta(146, "146:suscríbete", "146:patriarca", [globo("Compártela con un papá", { x: 1460, y: 300, tamano: 38, halo: ORO, en: "146:compártela" })]),
  { f: 147, fondo: "relato-sagrado", cam: "aleja", els: [fig(JOSE, { x: 960, y: 560, escala: 1.6, cara: "serena", aureola: true, brillo: 0.6 }), pz("resplandor", { y: 440, radio: 700, opacidad: 0.3, capa: -1 })] },
  // la pantalla final (15 s sin voz): la tarjeta arriba y abajo espacio libre para los elementos de fin de YouTube
  { f: "fin", fondo: "relato-sagrado", cam: "quieto", els: [pz("suscribir", { canal: CANAL, escala: 0.9, y: 190, entra: "aparece", pulsa: 1 }), globo("Gracias por acompañarnos", { y: 330, tamano: 40, en: 0.6, halo: ORO })] },
];
p.pantallaFinal = 15;

// ---------------------------------------------------------------- a proyecto.json
const escenas = [{ nombre: "video", tomas: [] }];
tomas.forEach((t, i) => {
  const fin = i < tomas.length - 1 ? ini(tomas[i + 1].f) : T.duracion + (p.pantallaFinal || 0), d = Math.max(1, fin - ini(t.f));
  // lo que no tiene un momento propio (en) ya está en el cuadro al cortar: sin fundido de entrada
  const dibujo = { fondo: t.fondo, camara: cam(t.cam || "acerca", d, t.x ?? 960), elementos: t.els.map((e) => (e.en === undefined && e.entra === "aparece" ? { ...e, entra: "ninguna" } : { ...e })) };
  if (t.fondoOpts) dibujo.fondoOpts = t.fondoOpts;
  escenas[0].tomas.push({ desde: t.f === 1 ? 0 : t.f, dibujo });
});
p.escenas = escenas;
writeFileSync(join(DIR, "proyecto.json"), JSON.stringify(p, null, 2) + "\n");
console.log(`${tomas.length} tomas`);
