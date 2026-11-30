// Las tomas de «Por qué Dios calla cuando más necesitas escuchar su voz» (16:9, estilo relato). Genera proyecto.json → escenas.
// node proyectos/2026-11-29-dios-calla-tormenta/tomas.mjs   (después: node barcada.mjs tomas <proyecto>)
// Una toma por frase (casi siempre): `f` es el número de frase donde empieza; los tiempos dentro de la toma van en
// segundos desde que empieza o como "frase:palabra".
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const p = JSON.parse(readFileSync(join(DIR, "proyecto.json"), "utf8"));
const T = JSON.parse(readFileSync(join(DIR, "voz", "tiempos.json"), "utf8"));
const ini = (n) => (n === "fin" ? T.duracion : T.frases[n - 1].inicio);

// ---------------------------------------------------------------- personajes
const TU = { vestuario: "campesino", barba: "no", color: "#5a6f9a", pelo: "#2a1a10" };   // quien mira el video
const JESUS = { vestuario: "jesus", rayos: false }, ELIAS = "profeta", TERESA = "sari", LEWIS = { vestuario: "escritor", barba: "no" };
const MARTA = { vestuario: "mujer", color: "#c8704a", pelo: "#4a2a16" }, MARIA = { vestuario: "mujer", color: "#6a7ac0", pelo: "#3a2214" };
const LAZARO = { vestuario: "campesino", color: "#8a7a5a", barba: "castaña" }, PEDRO = { vestuario: "pescador", barba: "gris", color: "#b07a4a" };
const DISC = [{ vestuario: "pescador" }, PEDRO, { vestuario: "pescador", color: "#6a8a5a", barba: "castaña" }, { vestuario: "pescador", color: "#a05a5a", barba: "no" }];

// ---------------------------------------------------------------- piezas y cámaras
const fig = (v, o = {}) => ({ pieza: "figura", ...(typeof v === "string" ? { vestuario: v } : v), x: 960, y: 480, escala: 1.6, entra: "aparece", dura: 0.8, ...o });
const medio = (v, o = {}) => fig(v, { y: 610, escala: 2.3, ...o });
const cerca = (v, o = {}) => fig(v, { y: 800, escala: 3.2, ...o });
const pz = (pieza, o = {}) => ({ pieza, x: 960, y: 540, entra: "aparece", dura: 0.8, ...o });
const globo = (texto, o = {}) => pz("globo", { texto, y: 150, tamano: 46, entra: "rebote", dura: 0.5, ...o });
const dato = (o = {}) => pz("dato", { y: 860, tamano: 96, entra: "rebote", dura: 0.5, ...o });
const doc = (titulo, lineas, o = {}) => pz("documento", { titulo, lineas, y: 560, escala: 0.95, ancho: 640, alto: 760, rot: -2, ...o });
const vela = (o = {}) => pz("vela", { x: 1460, y: 780, ...o });
// la barca en la tormenta: la barca, sus olas delante y (si se pide) lluvia por encima
const barca = (o = {}, olas = 1) => [pz("barca", { y: 720, escala: 1, dormido: true, ...o }), pz("olas", { y: 860, capa: 2, fuerza: olas, entra: "ninguna" })];
const cam = (tipo, d, x = 960, y = 540) => ({
  quieto: [[0, { zoom: 1.02, x, y }]],
  acerca: [[0, { zoom: 1, x, y }], [d, { zoom: 1.12, x, y }]],
  aleja: [[0, { zoom: 1.14, x, y }], [d, { zoom: 1, x, y }]],
  izq: [[0, { zoom: 1.1, x: x + 90, y }], [d, { zoom: 1.1, x: x - 90, y }]],
  der: [[0, { zoom: 1.1, x: x - 90, y }], [d, { zoom: 1.1, x: x + 90, y }]],
  baja: [[0, { zoom: 1.12, x, y: y - 70 }], [d, { zoom: 1.12, x, y: y + 70 }]],
  sube: [[0, { zoom: 1.12, x, y: y + 70 }], [d, { zoom: 1.12, x, y: y - 70 }]],
}[tipo]);
const CASA = { ventana: 0.74, chimenea: 0.08 };
const cuarto = (o = {}) => [pz("cama", { x: 760, y: 820, escala: 1.1, entra: "ninguna" }), fig(TU, { x: 820, y: 640, escala: 1.15, cara: "preocupada", pose: "esconde", ...o }), vela({ x: 1260, y: 800, escala: 0.8 })];
const cta = (n, a, b) => ({ f: n, fondo: "relato-noche", cam: "acerca", els: [pz("suscribir", { canal: "@tiempoparaDios", escala: 1.25, y: 520, entra: "rebote", params: { pulsa: [[a, 0], [b, 1]] } }), pz("resplandor", { y: 520, radio: 900, opacidad: 0.25, capa: -1 })] });
const biblia = (titulo, lineas, o = {}) => ({ fondo: "relato-madera", cam: "acerca", els: [doc(titulo, lineas, o), vela({ x: 1480 })] });

// ---------------------------------------------------------------- las tomas
const tomas = [
  // ===== el gancho
  { f: 1, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto(), dato({ texto: "3:00 a. m.", y: 200, x: 560, tamano: 80, en: "1:tres" })] },
  { f: 2, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ pose: "reza", cara: "preocupada", brillo: 0.3 }), globo("¿Dónde estás, Dios?", { x: 620, y: 220, en: "2:pedido" })] },
  { f: 3, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [cerca(TU, { cara: "preocupada", y: 820 })] },
  { f: 4, fondo: "relato-noche", cam: "aleja", els: [fig(TU, { y: 560, escala: 1.4, cara: "atenta" }), fig("silueta", { x: 520, y: 580, escala: 1.2, opacidad: 0.5, en: "4:primero" }), fig("silueta", { x: 1400, y: 580, escala: 1.2, opacidad: 0.5, en: "4:primero" })] },
  { f: 5, fondo: "relato-tormenta", cam: "acerca", els: [...barca({ miedo: true })] },
  { f: 6, fondo: "relato-campo", cam: "acerca", els: [pz("tumba", { x: 1240, y: 620, escala: 0.7 }), fig(MARTA, { x: 560, y: 560, escala: 1.3, cara: "llora" }), fig(MARIA, { x: 820, y: 560, escala: 1.3, cara: "llora", en: 0.3 })] },
  { f: 7, fondo: "relato-calvario", cam: "acerca", els: [] },
  { f: 8, fondo: "relato-madera", cam: "aleja", els: [doc("Santa Biblia", ["Marcos 4", "1 Reyes 19", "Juan 11", "Mateo 27"], { escala: 0.85, params: { progreso: [["8:recorrer", 0], ["8:abierta", 1]] } }), vela({ x: 1480 })] },
  { f: 9, fondo: "relato-noche", cam: "acerca", els: [fig(TU, { y: 560, escala: 1.5, cara: "atenta", params: { brillo: [["9:descubrir", 0], ["9:silencio", 0.8]] } })] },
  { f: 10, fondo: "relato-sagrado", cam: "aleja", els: [fig(TU, { x: 760, y: 560, escala: 1.4, cara: "serena" }), fig(JESUS, { x: 1180, y: 520, escala: 1.5, opacidad: 0.85, en: "10:nunca" })] },
  cta(11, "11:suscríbete", "11:gratis"),
  { f: 12, fondo: "relato-mar", cam: "acerca", els: [pz("barca", { y: 700, escala: 0.6, dormido: false, balanceo: 2 })] },
  // ===== 1. El que dormía en la barca
  { f: 13, fondo: "relato-mar", cam: "der", els: [dato({ texto: "Mar de Galilea", y: 190, tamano: 70, en: "13:galilea" })] },
  { f: 14, fondo: "relato-mar", fondoOpts: { suelo: 760 }, cam: "acerca", els: [fig(JESUS, { x: 760, y: 560, escala: 1.5, pose: "senala" }), ...DISC.slice(0, 3).map((d, i) => fig(d, { x: 1150 + i * 220, y: 590, escala: 1.25 })), globo("«Pasemos al otro lado»", { en: "14:pasemos" })] },
  { f: 15, fondo: "relato-madera", cam: "acerca", els: [doc("Marcos 4:35", ["«Pasemos al otro lado»"], { params: { progreso: [["15:guarda", 0], ["15:importante", 1]] } }), vela({ x: 1480 })] },
  { f: 16, fondo: "relato-mar", cam: "izq", els: [pz("barca", { y: 700, escala: 0.9, dormido: true, balanceo: 2 })] },
  { f: 17, fondo: "relato-tormenta", fondoAnim: { calma: [[0, 0.9], ["17:tempestad", 0]] }, cam: "acerca", els: barca({ balanceo: 4 }) },
  { f: 18, fondo: "relato-tormenta", cam: "acerca", els: barca({ balanceo: 9, miedo: true }) },
  { f: 19, fondo: "relato-tormenta", cam: "acerca", els: [medio(PEDRO, { cara: "preocupada", y: 640 }), pz("lluvia", { capa: 3, entra: "ninguna" })] },
  { f: 20, fondo: "relato-tormenta", cam: "acerca", x: 1300, els: [pz("barca", { x: 700, y: 760, escala: 1.6, dormido: true, balanceo: 7, miedo: true, gente: ["#7f9fcc", "#b07a4a"] }), pz("olas", { y: 940, capa: 2, entra: "ninguna" })] },
  { f: 22, fondo: "relato-tormenta", cam: "acerca", els: [pz("barca", { x: 560, y: 780, escala: 2.2, dormido: true, balanceo: 5, gente: [] }), pz("olas", { y: 980, capa: 2, entra: "ninguna" })] },
  { f: 23, fondo: "relato-tormenta", cam: "acerca", els: barca({ balanceo: 9, miedo: true }) },
  { f: 24, fondo: "relato-tormenta", cam: "acerca", els: [medio(PEDRO, { cara: "preocupada", y: 640, x: 760 }), globo("«Maestro, ¿no te importa", { x: 1160, y: 150, tamano: 42, en: "24:maestro" }), globo("que nos estemos hundiendo?»", { x: 1160, y: 280, tamano: 42, en: "24:hundiendo" }), pz("lluvia", { capa: 3, entra: "ninguna" })] },
  { f: 25, fondo: "relato-rojo", cam: "acerca", els: [globo("¿Puedes salvarnos?", { y: 380, en: "25:salvarlos", halo: "#ffd27a" }), globo("¿Te importamos?", { y: 620, tamano: 64, en: "25:importan", halo: "#ff7a5a" })] },
  { f: 26, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: cuarto({ cara: "llora" }) },
  { f: 27, fondo: "relato-tormenta", fondoAnim: { calma: [["27:calla", 0], ["27:enmudece", 0.6]] }, cam: "acerca", els: [fig(JESUS, { y: 520, escala: 1.6, brazos: 1, brillo: 0.6 }), pz("olas", { y: 900, capa: 2, entra: "ninguna" }), globo("«Calla, enmudece»", { y: 140, en: "27:calla", halo: "#fff1c4" })] },
  { f: 28, fondo: "relato-tormenta", fondoAnim: { calma: [[0, 0.6], [2, 1]] }, cam: "aleja", els: [pz("barca", { y: 720, escala: 1, dormido: false, balanceo: 1 }), pz("olas", { y: 880, capa: 2, fuerza: 0.15, entra: "ninguna" })] },
  { f: 29, fondo: "relato-tormenta", fondoOpts: { calma: 1 }, cam: "acerca", els: [medio(JESUS, { cara: "serena", x: 820 }), globo("«¿Por qué tienen tanto miedo?»", { x: 1240, y: 200, tamano: 40, en: "29:qué", halo: "#fff1c4" })] },
  { f: 30, fondo: "relato-madera", cam: "acerca", els: [doc("Marcos 4:35", ["«Pasemos al otro lado»"], { brillo: 1 }), pz("resplandor", { y: 560, radio: 700, capa: -1, opacidad: 0.3, en: "30:pasemos" })] },
  { f: 31, fondo: "relato-mar", cam: "der", els: [pz("barca", { x: 500, y: 720, escala: 0.7, dormido: true, balanceo: 2, mueve: [["31:llegar", { x: 1400, y: 700, escala: 0.6, rot: 0 }]] }), pz("resplandor", { x: 1560, y: 560, radio: 400, capa: -1, en: "31:llegar" })] },
  { f: 32, fondo: "relato-tormenta", cam: "acerca", els: barca({ balanceo: 7 }) },
  { f: 33, fondo: "relato-tormenta", cam: "acerca", els: [pz("barca", { x: 860, y: 760, escala: 1.6, dormido: true, balanceo: 6, gente: ["#7f9fcc", "#b07a4a", "#6a8a5a"] }), pz("olas", { y: 940, capa: 2, entra: "ninguna" }), pz("lluvia", { capa: 3, entra: "ninguna" })] },
  { f: 34, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ cara: "serena", pose: "reza", brillo: 0.4 }), fig(JESUS, { x: 1180, y: 560, escala: 1.3, opacidad: 0.8, en: "34:barca" })] },
  // ===== 2. Cuando hasta Jesús preguntó por qué
  { f: 35, fondo: "relato-noche", cam: "sube", els: [] },
  { f: 36, fondo: "relato-calvario", cam: "acerca", els: [dato({ texto: "Jerusalén · mediodía", y: 180, tamano: 64, en: "36:jerusalén" })] },
  { f: 37, fondo: "relato-calvario", fondoOpts: { cruces: 1 }, cam: "acerca", els: [] },
  { f: 38, fondo: "relato-calvario", fondoOpts: { cruces: 1 }, cam: "acerca", els: [globo("«Elí, Elí, ¿lama sabactani?»", { y: 200, en: "38:elí", halo: "#ff7a5a" })] },
  { f: 39, fondo: "relato-rojo", cam: "acerca", els: [globo("«Dios mío, Dios mío,", { y: 380, en: "39:dios", halo: "#ff7a5a" }), globo("¿por qué me has abandonado?»", { y: 560, en: "39:abandonado", halo: "#ff7a5a" })] },
  { f: 40, fondo: "relato-calvario", fondoOpts: { cruces: 1 }, cam: "acerca", els: [pz("resplandor", { y: 360, radio: 500, capa: -1, opacidad: 0.25 })] },
  { f: 41, fondo: "relato-noche", cam: "acerca", els: [fig(TU, { y: 560, escala: 1.5, cara: "atenta", pose: "esconde", params: { brillo: [["41:mira", 0], ["41:primero", 0.7]] } })] },
  { f: 42, fondo: "relato-madera", cam: "acerca", els: [doc("Salmo 22", ["Dios mío, Dios mío,", "¿por qué me has", "desamparado?"], { params: { progreso: [["42:palabras", 0], ["42:momento", 1]] } }), vela({ x: 1480 })] },
  { f: 43, fondo: "relato-pergamino", cam: "acerca", els: [doc("Salmo 22", ["Un canto de David"], { escala: 0.9, rot: 0 }), dato({ texto: "Salmo 22", en: "43:veintidós" })] },
  { f: 44, ...biblia("Salmo 22:2", ["«Dios mío, clamo de día,", "y no respondes;", "y de noche, y no hay", "para mí descanso»"], { params: { progreso: [["44:clamo", 0], ["44:descanso", 1]] } }) },
  { f: 45, fondo: "relato-madera", cam: "aleja", els: [doc("Salmos", ["13 · 22 · 42 · 88"], { x: 620, escala: 0.75, rot: -5 }), doc("Habacuc", ["1:2"], { x: 1300, escala: 0.75, rot: 4, en: "45:escrito" })] },
  { f: 46, ...biblia("Salmo 13:1", ["«¿Hasta cuándo, Señor?", "¿Me olvidarás", "para siempre?»"], { params: { progreso: [["46:cuándo", 0], ["46:siempre", 1]] } }) },
  { f: 47, ...biblia("Habacuc 1:2", ["«¿Hasta cuándo", "gritaré, y no oirás?»"], { params: { progreso: [["47:cuándo", 0], ["47:oirás", 1]] } }) },
  { f: 48, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ cara: "atenta", pose: "reza" }), doc("Salmos", [""], { x: 1340, y: 420, escala: 0.4, rot: 6, en: "48:uses" })] },
  { f: 49, fondo: "relato-pergamino", cam: "acerca", els: [doc("Salmo 22", ["v. 1 · abandono", "…", "v. 31 · alabanza"], { escala: 0.9, rot: 0 })] },
  { f: 50, fondo: "relato-rojo", cam: "acerca", els: [globo("«¿Por qué me has abandonado?»", { y: 400, en: 0.2, halo: "#ff7a5a" })] },
  { f: 51, fondo: "relato-sagrado", cam: "aleja", els: [pz("multitud", { x: 960, y: 640, ancho: 2300, alto: 440, luces: 0.25, brazos: 1, densidad: 0.7, entra: "ninguna" }), globo("Alabanza", { y: 200, tamano: 60, en: "51:alabanza", halo: "#fff1c4" })] },
  { f: 52, fondo: "relato-calvario", cam: "aleja", els: [dato({ texto: "viernes", y: 180, tamano: 80, en: "52:viernes" })] },
  { f: 53, fondo: "relato-noche", fondoOpts: { suelo: 760 }, cam: "acerca", els: [pz("tumba", { y: 620, escala: 0.9 }), dato({ texto: "sábado", y: 140, tamano: 80, en: "53:sábado" })] },
  { f: 54, fondo: "relato-sagrado", cam: "aleja", els: [pz("tumba", { y: 640, escala: 0.9, params: { abierta: [["54:después", 0], ["54:domingo", 1]], luz: [["54:después", 0], ["54:domingo", 1]] } }), dato({ texto: "domingo", y: 140, tamano: 80, en: "54:domingo" })] },
  { f: 55, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ cara: "serena" }), pz("resplandor", { x: 1440, y: 330, radio: 380, capa: -1, opacidad: 0.4, en: "55:domingo" })] },
  // ===== 3. No estaba en el viento
  { f: 56, fondo: "relato-madera", cam: "aleja", els: [doc("1 Reyes 19", ["Elías"], { escala: 0.9 }), vela({ x: 1480 })] },
  { f: 57, fondo: "relato-campo", cam: "acerca", els: [fig(ELIAS, { y: 520, escala: 1.6, brazos: 1, cara: "feliz", brillo: 0.6 }), pz("resplandor", { y: 0, radio: 700, capa: -1, color: "#ff9a3a", en: "57:fuego" })] },
  { f: 58, fondo: "relato-rojo", cam: "acerca", els: [fig("reina", { y: 520, escala: 1.6, pose: "senala", cara: "preocupada" }), pz("senalar", { x: 1300, y: 520, rot: 180, manga: "#7a4bb0", en: "58:matarlo" })] },
  { f: 59, fondo: "relato-desierto", cam: "der", els: [pz("encina", { x: 1400, y: 500, escala: 0.7 }), fig(ELIAS, { x: 500, y: 600, escala: 1.1, cara: "preocupada", mueve: [["59:arbusto", { x: 1250, y: 620, escala: 1.1, rot: 0 }]] })] },
  { f: 60, fondo: "relato-desierto", cam: "acerca", els: [pz("encina", { x: 1100, y: 470, escala: 0.9 }), fig(ELIAS, { x: 960, y: 640, escala: 1.3, cara: "llora", pose: "esconde" }), globo("«Basta ya, Señor»", { x: 760, y: 180, en: "60:basta" })] },
  { f: 61, fondo: "relato-noche", cam: "acerca", els: [pz("encina", { x: 1100, y: 470, escala: 0.9 }), fig(ELIAS, { x: 960, y: 640, escala: 1.3, cara: "serena", pose: "esconde" })] },
  { f: 62, fondo: "relato-noche", cam: "acerca", els: [pz("encina", { x: 1200, y: 470, escala: 0.9 }), fig(ELIAS, { x: 1060, y: 640, escala: 1.3, cara: "serena", pose: "esconde" }), fig("angel", { x: 620, y: 500, escala: 1.5, en: "62:ángel", entra: "crece" }), globo("«Levántate, y come»", { x: 760, y: 140, en: "62:levántate", halo: "#fff1c4" })] },
  { f: 63, fondo: "relato-noche", cam: "acerca", els: [pz("pan", { x: 960, y: 640, escala: 1.6 })] },
  { f: 64, fondo: "relato-noche", cam: "acerca", els: [fig(ELIAS, { y: 620, escala: 1.4, cara: "serena", pose: "esconde", brillo: 0.4 }), fig("angel", { x: 560, y: 480, escala: 1.2, opacidad: 0.7 })] },
  { f: 65, fondo: "relato-desierto", cam: "der", els: [fig(ELIAS, { x: 400, y: 620, escala: 0.9, mueve: [["65:horeb", { x: 1500, y: 560, escala: 0.6, rot: 0 }]] }), dato({ texto: "40 días y 40 noches", y: 180, tamano: 70, en: "65:cuarenta" })] },
  { f: 66, fondo: "relato-cueva", cam: "acerca", els: [fig(ELIAS, { y: 700, escala: 1.2, cara: "atenta" }), globo("«Sal fuera, y ponte en el monte»", { y: 120, tamano: 40, en: "66:sal", halo: "#fff1c4" })] },
  { f: 67, fondo: "relato-cueva", cam: "acerca", els: [pz("lluvia", { capa: 3, fuerza: 0.6, rot: -40, entra: "ninguna" }), fig(ELIAS, { y: 720, escala: 1.1, cara: "sorprendida", pose: "esconde", accion: "tiembla" }), globo("No estaba en el viento", { y: 120, tamano: 40, en: "67:pero" })] },
  { f: 68, fondo: "relato-cueva", cam: "acerca", els: [fig(ELIAS, { y: 720, escala: 1.1, cara: "sorprendida", pose: "esconde", accion: "tiembla" }), globo("Ni en el terremoto", { y: 120, tamano: 40, en: "68:pero" })] },
  { f: 69, fondo: "relato-cueva", cam: "acerca", els: [pz("resplandor", { y: 380, radio: 500, color: "#ff6a2a", capa: -1, opacidad: 0.7 }), fig(ELIAS, { y: 720, escala: 1.1, cara: "preocupada", pose: "esconde" }), globo("Ni en el fuego", { y: 120, tamano: 40, en: "69:pero" })] },
  { f: 70, fondo: "relato-cueva", fondoAnim: { luz: [["70:después", 0], ["70:silbo", 1]] }, cam: "acerca", els: [fig(ELIAS, { y: 720, escala: 1.1, cara: "atenta" }), globo("«un silbo apacible y delicado»", { y: 120, en: "70:silbo", halo: "#fff1c4" })] },
  { f: 71, fondo: "relato-cueva", fondoOpts: { luz: 1 }, cam: "acerca", els: [globo("un susurro", { x: 620, y: 260, tamano: 40, en: "71:susurro", halo: "#fff1c4" }), globo("una brisa suave", { x: 1300, y: 360, tamano: 40, en: "71:brisa", halo: "#fff1c4" }), globo("casi un silencio", { x: 900, y: 520, tamano: 40, en: "71:casi", halo: "#fff1c4" })] },
  { f: 72, fondo: "relato-cueva", fondoOpts: { luz: 1, cielo: "alba" }, cam: "acerca", els: [fig(ELIAS, { y: 680, escala: 1.3, pose: "reza", cara: "serena", brillo: 0.8 })] },
  { f: 73, fondo: "relato-cueva", fondoOpts: { luz: 1, cielo: "alba" }, cam: "aleja", els: [cerca(ELIAS, { cara: "serena", brillo: 0.6 })] },
  { f: 74, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ cara: "atenta" }), globo("…", { x: 1300, y: 280, tamano: 40, en: "74:susurro", halo: "#fff1c4" })] },
  { f: 75, fondo: "relato-madera", cam: "der", els: [doc("Salmo 46", ["Dios es nuestro amparo"], { x: 560, escala: 0.7, rot: -5, en: "75:versículo" }), globo("«¿Cómo estás?»", { x: 1060, y: 300, tamano: 40, en: "75:llama" }), pz("pan", { x: 1420, y: 640, escala: 1, en: "75:pan" })] },
  // ===== 4. Dos días de silencio
  { f: 76, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: cuarto({ cara: "atenta" }) },
  { f: 77, fondo: "relato-campo", cam: "der", els: [fig(MARTA, { x: 520, y: 520, escala: 1.3, en: "77:marta" }), fig(MARIA, { x: 820, y: 520, escala: 1.3, en: "77:maría" }), fig(LAZARO, { x: 1120, y: 520, escala: 1.4, en: "77:lázaro" })] },
  { f: 78, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [pz("cama", { x: 760, y: 820, escala: 1.1, entra: "ninguna" }), fig(MARTA, { x: 1200, y: 620, escala: 1.3, cara: "preocupada" }), fig(LAZARO, { x: 640, y: 760, escala: 0.9, cara: "preocupada", rot: -80 })] },
  { f: 79, fondo: "relato-madera", cam: "acerca", els: [doc("Juan 11:3", ["«Señor, el que tú amas", "está enfermo»"], { params: { progreso: [["79:mandan", 0], ["79:enfermo", 1]] } }), vela({ x: 1480 })] },
  { f: 80, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [fig(MARTA, { x: 760, y: 560, escala: 1.4, pose: "reza" }), fig(MARIA, { x: 1160, y: 560, escala: 1.4, pose: "reza", en: 0.3 })] },
  { f: 81, ...biblia("Juan 11:5", ["«Jesús amaba a Marta,", "a su hermana", "y a Lázaro»"], { params: { progreso: [["81:dice", 0], ["81:lázaro", 1]] } }) },
  { f: 82, fondo: "relato-madera", cam: "acerca", els: [doc("Juan 11:6", [""], { escala: 0.9 })] },
  { f: 83, ...biblia("Juan 11:6", ["«se quedó dos días más", "en el lugar", "donde estaba»"], { params: { progreso: [["83:quedó", 0], ["83:estaba", 1]] } }) },
  { f: 84, fondo: "relato-sagrado", cam: "acerca", els: [medio(JESUS, { cara: "serena" }), globo("Los amaba… y esperó", { y: 140, en: "84:esperó", halo: "#fff1c4" })] },
  { f: 85, fondo: "relato-campo", cam: "izq", els: [fig(MARTA, { x: 640, y: 560, escala: 1.3, cara: "preocupada" }), fig(MARIA, { x: 900, y: 560, escala: 1.3, cara: "preocupada" }), dato({ texto: "2 días", x: 1400, y: 220, tamano: 80, en: "85:días" })] },
  { f: 86, fondo: "relato-noche", cam: "acerca", els: [vela({ x: 960, y: 700, escala: 1.4, params: { brillo: [["86:lázaro", 1], ["86:muere", 0]] } })] },
  { f: 87, fondo: "relato-campo", cam: "acerca", els: [pz("tumba", { x: 1200, y: 620, escala: 0.7 }), fig(JESUS, { x: 560, y: 540, escala: 1.4, en: "87:jesús" }), dato({ texto: "4 días", x: 1200, y: 200, tamano: 80, en: "87:cuatro" })] },
  { f: 88, fondo: "relato-campo", cam: "acerca", els: [fig(JESUS, { x: 660, y: 540, escala: 1.5, cara: "serena" }), fig(MARTA, { x: 1160, y: 560, escala: 1.4, cara: "llora" }), globo("«Señor, si hubieras estado aquí…»", { y: 140, tamano: 42, en: "88:señor" })] },
  { f: 89, fondo: "relato-campo", cam: "acerca", els: [fig(JESUS, { x: 660, y: 540, escala: 1.5, cara: "preocupada" }), fig(MARIA, { x: 1100, y: 640, escala: 1.2, cara: "llora", pose: "reza" })] },
  { f: 90, fondo: "relato-madera", cam: "acerca", els: [doc("Juan 11:35", [""], { escala: 0.9 }), vela({ x: 1480 })] },
  { f: 91, fondo: "relato-campo", cam: "acerca", els: [cerca(JESUS, { cara: "llora" }), globo("«Jesús lloró»", { y: 130, en: "91:lloró" })] },
  { f: 92, fondo: "relato-campo", cam: "aleja", els: [pz("tumba", { x: 1240, y: 620, escala: 0.7 }), fig(JESUS, { x: 620, y: 540, escala: 1.5, cara: "llora" })] },
  { f: 93, fondo: "relato-campo", cam: "acerca", els: [fig(MARTA, { x: 620, y: 560, escala: 1.4, cara: "llora" }), fig(JESUS, { x: 960, y: 540, escala: 1.5, cara: "llora", pose: "abraza" }), fig(MARIA, { x: 1300, y: 560, escala: 1.4, cara: "llora" })] },
  { f: 94, fondo: "relato-sagrado", cam: "acerca", els: [medio(JESUS, { cara: "llora", brillo: 0.6 })] },
  { f: 95, fondo: "relato-campo", cam: "acerca", els: [pz("tumba", { x: 1200, y: 620, escala: 0.75, params: { abierta: [["95:pone", 0], ["95:tumba", 1]] } }), fig(JESUS, { x: 560, y: 540, escala: 1.5, pose: "senala", brillo: 0.5 }), globo("«¡Lázaro, ven fuera!»", { x: 760, y: 140, en: "95:lázaro", halo: "#fff1c4" })] },
  { f: 96, fondo: "relato-sagrado", cam: "aleja", els: [pz("tumba", { y: 640, escala: 0.9, abierta: 1, luz: 1 }), fig(LAZARO, { y: 620, escala: 1.1, cara: "sorprendida", entra: "crece", en: "96:sale" })] },
  { f: 97, fondo: "relato-campo", cam: "aleja", els: [fig(MARTA, { x: 560, y: 540, escala: 1.3, cara: "feliz", brazos: 1 }), fig(LAZARO, { x: 960, y: 520, escala: 1.4, cara: "feliz" }), fig(MARIA, { x: 1360, y: 540, escala: 1.3, cara: "feliz", brazos: 1 }), dato({ texto: "resurrección", y: 160, tamano: 70, en: "97:resurrección" })] },
  { f: 98, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ cara: "serena", brillo: 0.5 }), pz("resplandor", { x: 1440, y: 330, radio: 380, capa: -1, opacidad: 0.4, en: "98:preparando" })] },
  // ===== 5. Los que también lo sintieron
  { f: 99, fondo: "relato-noche", cam: "acerca", els: [fig(TU, { y: 560, escala: 1.5, cara: "preocupada", pose: "esconde" })] },
  { f: 100, fondo: "relato-pergamino", cam: "acerca", els: [dato({ texto: "siglo XX", y: 540, tamano: 110, en: "100:siglo" })] },
  { f: 101, fondo: "relato-campo", cam: "der", els: [fig(TERESA, { x: 760, y: 560, escala: 1.4, pose: "abraza" }), fig({ vestuario: "nino", color: "#8a7a6a" }, { x: 1160, y: 620, escala: 1.0 }), dato({ texto: "Calcuta", x: 1400, y: 200, tamano: 70, en: "101:calcuta" })] },
  { f: 102, fondo: "relato-monasterio", cam: "acerca", els: [medio(TERESA, { cara: "serena", brillo: 0.3 }), globo("Madre Teresa", { y: 140, en: "102:teresa" })] },
  { f: 103, fondo: "relato-madera", cam: "acerca", els: [doc("Cartas", ["1946 – 1997"], { x: 640, escala: 0.75, rot: -5 }), doc("Ven, sé mi luz", ["2007"], { x: 1280, escala: 0.75, rot: 4, en: "103:publicaron" })] },
  { f: 104, fondo: "relato-noche", cam: "aleja", els: [pz("multitud", { x: 960, y: 660, ancho: 2300, alto: 420, luces: 0.2, densidad: 0.7, entra: "ninguna" })] },
  { f: 105, fondo: "relato-monasterio", cam: "acerca", els: [fig(TERESA, { y: 620, escala: 1.5, pose: "reza", cara: "preocupada" }), dato({ texto: "≈ 50 años", y: 180, tamano: 90, en: "105:cincuenta" })] },
  { f: 106, fondo: "relato-madera", cam: "acerca", els: [doc("Carta", ["«…ese terrible dolor", "de pérdida,", "de que Dios no me quiere…»"], { params: { progreso: [["106:carta", 0], ["106:quisiera", 1]] } }), vela({ x: 1480, brillo: 0.5 })] },
  { f: 107, fondo: "relato-campo", cam: "izq", els: [fig(TERESA, { x: 700, y: 560, escala: 1.4, pose: "carga" }), fig({ vestuario: "campesino", color: "#7a6a5a", barba: "gris" }, { x: 1160, y: 580, escala: 1.3, cara: "serena", en: "107:servir" })] },
  { f: 108, fondo: "relato-calvario", fondoOpts: { cruces: 1 }, cam: "acerca", els: [fig(TERESA, { x: 960, y: 820, escala: 1.0, pose: "reza", brillo: 0.6 }), globo("amar la oscuridad", { y: 160, tamano: 44, en: "108:amar", halo: "#fff1c4" })] },
  { f: 109, fondo: "relato-noche", cam: "aleja", els: [pz("fachada", { x: 960, y: 760, escala: 0.85, entra: "ninguna", luz: 1, emblema: "cruz" }), pz("multitud", { x: 960, y: 720, ancho: 2300, alto: 380, luces: 0.1, densidad: 0.7, entra: "ninguna" }), dato({ texto: "2016 · santa", y: 160, tamano: 76, en: "109:dieciséis" })] },
  { f: 110, fondo: "relato-sagrado", cam: "acerca", els: [fig(TERESA, { y: 540, escala: 1.5, aureola: true, cara: "serena", brillo: 0.6 })] },
  { f: 111, fondo: "relato-madera", cam: "acerca", els: [fig(LEWIS, { x: 760, y: 560, escala: 1.4, cara: "atenta" }), doc("Narnia", [""], { x: 1300, escala: 0.55, rot: 5, en: "111:narnia" })] },
  { f: 112, fondo: "relato-casa", fondoOpts: { ventana: 0.74, chimenea: 0.12 }, cam: "acerca", els: [fig(LEWIS, { x: 760, y: 620, escala: 1.3, cara: "llora" }), dato({ texto: "1960", x: 1340, y: 640, tamano: 90, en: "112:sesenta" })] },
  { f: 113, fondo: "relato-madera", cam: "acerca", els: [doc("Una pena observada", ["1961"], { params: { progreso: [["113:escribió", 0], ["113:observada", 1]] } }), vela({ x: 1480, brillo: 0.6 })] },
  { f: 114, fondo: "relato-puerta", cam: "acerca", els: [fig(LEWIS, { y: 760, escala: 1.0, cara: "preocupada", pose: "esconde" }), globo("…silencio.", { y: 140, en: "114:silencio", halo: "#c8b48a" })] },
  { f: 115, fondo: "relato-puerta", cam: "acerca", els: [fig(LEWIS, { y: 760, escala: 1.0, cara: "atenta" })] },
  { f: 116, fondo: "relato-puerta", fondoAnim: { abierta: [["116:puerta", 0], ["116:cerrojo", 0.6]] }, cam: "acerca", els: [fig(LEWIS, { y: 760, escala: 1.0, cara: "serena" })] },
  { f: 117, fondo: "relato-casa", fondoOpts: { ventana: 0.74, chimenea: 0.12 }, cam: "acerca", els: [medio(LEWIS, { cara: "atenta", x: 860 })] },
  { f: 118, fondo: "relato-noche", cam: "aleja", els: [fig(TERESA, { x: 540, y: 540, escala: 1.2 }), fig(LEWIS, { x: 820, y: 540, escala: 1.25, en: 0.3 }), fig(ELIAS, { x: 1100, y: 540, escala: 1.25, en: 0.6 }), fig(TU, { x: 1380, y: 540, escala: 1.25, en: "118:tú" })] },
  // ===== 6. Qué hacer mientras Dios calla
  { f: 119, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: cuarto({ cara: "atenta" }) },
  { f: 120, fondo: "relato-noche", fondoOpts: { suelo: 760 }, cam: "der", els: [0, 1, 2, 3, 4].map((i) => vela({ x: 360 + i * 300, y: 820, escala: 0.8, en: `120:luces`, dura: 0.6 + i * 0.3 })) },
  { f: 121, fondo: "relato-noche", cam: "acerca", els: [vela({ x: 960, y: 760, escala: 1.2 }), dato({ texto: "1 · Dile la verdad", y: 220, tamano: 76, en: "121:verdad" })] },
  { f: 122, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ cara: "llora", pose: "reza" }), globo("Estoy cansado", { x: 560, y: 200, tamano: 38, en: "122:cansado" }), globo("No entiendo", { x: 1240, y: 260, tamano: 38, en: "122:salmos" })] },
  { f: 123, fondo: "relato-noche", cam: "acerca", els: [vela({ x: 760, y: 760 }), vela({ x: 1160, y: 760 }), dato({ texto: "2 · Quédate quieto", y: 220, tamano: 76, en: "123:quieto" })] },
  { f: 124, ...biblia("Salmo 46:10", ["«Estad quietos,", "y conoced que", "yo soy Dios»"], { params: { progreso: [["124:estad", 0], ["124:dios", 1]] } }) },
  { f: 125, fondo: "relato-campo", cam: "acerca", els: [fig(TU, { y: 560, escala: 1.5, pose: "reza", cara: "serena", brillo: 0.5 })] },
  { f: 126, fondo: "relato-noche", cam: "acerca", els: [vela({ x: 560, y: 760 }), vela({ x: 960, y: 760 }), vela({ x: 1360, y: 760 }), dato({ texto: "3 · Espera", y: 220, tamano: 76, en: "126:espera" })] },
  { f: 127, ...biblia("Lamentaciones 3:26", ["«Bueno es esperar", "en silencio la salvación", "del Señor»"], { params: { progreso: [["127:bueno", 0], ["127:señor", 1]] } }) },
  { f: 128, fondo: "relato-desierto", cam: "der", els: [fig(TU, { x: 400, y: 640, escala: 1.0, mueve: [["128:orilla", { x: 1300, y: 640, escala: 0.9, rot: 0 }]] })] },
  { f: 129, fondo: "relato-noche", cam: "acerca", els: [0, 1, 2, 3].map((i) => vela({ x: 420 + i * 360, y: 760 })).concat([dato({ texto: "4 · No camines solo", y: 220, tamano: 76, en: "129:solo" })]) },
  { f: 130, fondo: "relato-noche", cam: "acerca", els: [fig("angel", { x: 480, y: 520, escala: 1.2 }), pz("pan", { x: 780, y: 700, escala: 0.8 }), fig(MARTA, { x: 1200, y: 540, escala: 1.2, pose: "abraza", en: "130:hermanas" }), fig(MARIA, { x: 1440, y: 540, escala: 1.2, en: "130:hermanas" })] },
  { f: 131, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [fig(TU, { x: 760, y: 600, escala: 1.4, pose: "reza", cara: "serena" }), fig({ vestuario: "mujer", color: "#7a9a6a" }, { x: 1160, y: 600, escala: 1.35, pose: "reza", en: "131:rezar" })] },
  { f: 132, fondo: "relato-sagrado", cam: "acerca", els: [dato({ texto: "5 · Recuerda la promesa", y: 540, tamano: 80, en: "132:promesa" })] },
  { f: 133, fondo: "relato-tormenta", cam: "acerca", els: barca({ balanceo: 6, dormido: false }) },
  { f: 134, ...biblia("Isaías 43:2", ["«Cuando pases por las aguas,", "yo estaré contigo;", "y si por los ríos,", "no te anegarán»"], { params: { progreso: [["134:cuando", 0], ["134:anegarán", 1]] } }) },
  { f: 135, fondo: "relato-madera", cam: "acerca", els: [globo("si pasas", { x: 640, y: 380, tamano: 56, en: "135:si", halo: "#ff7a5a" }), globo("cuando pases", { x: 1260, y: 380, tamano: 64, en: "135:dice#2", halo: "#fff1c4" }), globo("yo estaré contigo", { y: 700, tamano: 56, en: "135:contigo", halo: "#fff1c4" })] },
  // ===== el cierre
  { f: 136, fondo: "relato-tormenta", fondoOpts: { rayos: 0.4 }, cam: "aleja", els: [] },
  { f: 137, fondo: "relato-tormenta", cam: "acerca", els: barca({ balanceo: 8, dormido: false, miedo: true, vela: false }) },
  { f: 138, fondo: "relato-tormenta", cam: "acerca", els: [...barca({ balanceo: 8, dormido: false, vela: false }), dato({ texto: "3:00 – 6:00 a. m.", y: 160, tamano: 76, en: "138:tres" })] },
  { f: 139, fondo: "relato-tormenta", fondoOpts: { rayos: 0.3 }, cam: "acerca", els: [fig(JESUS, { x: 1300, y: 600, escala: 1.3, brillo: 0.8 }), pz("olas", { y: 880, capa: 2, fuerza: 0.7, entra: "ninguna" }), globo("«Tengan ánimo; soy yo, no tengan miedo»", { y: 130, tamano: 40, en: "139:tengan", halo: "#fff1c4" })] },
  { f: 140, fondo: "relato-tormenta", cam: "acerca", els: [fig(PEDRO, { x: 760, y: 600, escala: 1.3, cara: "sorprendida", mueve: [["140:hundirse", { x: 760, y: 760, escala: 1.3, rot: 0 }]] }), fig(JESUS, { x: 1300, y: 600, escala: 1.3, brillo: 0.8 }), pz("olas", { y: 880, capa: 2, entra: "ninguna" })] },
  { f: 141, fondo: "relato-tormenta", cam: "acerca", els: [fig(PEDRO, { x: 860, y: 760, escala: 1.6, cara: "llora", brazos: 1 }), pz("olas", { y: 900, capa: 2, entra: "ninguna" }), globo("«Señor, sálvame»", { y: 150, en: "141:señor", halo: "#ff7a5a" })] },
  { f: 142, fondo: "relato-tormenta", fondoOpts: { rayos: 0.2 }, cam: "acerca", els: [fig(PEDRO, { x: 760, y: 720, escala: 1.4, cara: "sorprendida", brazos: 1 }), fig(JESUS, { x: 1120, y: 580, escala: 1.4, pose: "senala", brillo: 0.9, en: "142:extendió" }), pz("olas", { y: 900, capa: 2, fuerza: 0.6, entra: "ninguna" })] },
  { f: 143, fondo: "relato-sagrado", cam: "acerca", els: [pz("senalar", { x: 960, y: 540, rot: 0, manga: "#f1ece2", escala: 1.2 })] },
  { f: 144, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ cara: "preocupada" }), dato({ texto: "tu cuarta vigilia", x: 560, y: 200, tamano: 64, en: "144:vigilia" })] },
  { f: 145, fondo: "relato-noche", cam: "acerca", els: [globo("callado", { x: 680, y: 460, tamano: 64, en: "145:callado#2", halo: "#c8b48a" }), globo("≠ ausente", { x: 1240, y: 460, tamano: 64, en: "145:ausente", halo: "#fff1c4" })] },
  { f: 146, fondo: "relato-sagrado", cam: "aleja", els: [fig(JESUS, { y: 500, escala: 1.6, pose: "bendice" })] },
  { f: 147, fondo: "relato-casa", fondoOpts: CASA, cam: "acerca", els: [...cuarto({ cara: "serena", pose: "reza", brillo: 0.7 }), fig(JESUS, { x: 1180, y: 560, escala: 1.3, opacidad: 0.85, pose: "bendice" })] },
  { f: 148, fondo: "relato-cueva", fondoOpts: { luz: 1, cielo: "alba" }, cam: "acerca", els: [] },
  { f: 149, fondo: "relato-noche", cam: "acerca", els: [pz("globos", { y: 380, ancho: 1500, alto: 520, textos: Array(14).fill("Aquí estoy"), tamano: 38, desde: [0, 400], params: { progreso: [["149:escribe", 0], ["149:otros#2", 1]] } }), pz("multitud", { x: 960, y: 760, ancho: 2300, alto: 320, luces: 0.4, densidad: 0.6, entra: "ninguna" })] },
  cta(150, "150:suscríbete", "150:comparte"),
  { f: 151, fondo: "relato-tormenta", fondoAnim: { calma: [["151:tormenta", 0.3], ["151:queda", 1]] }, cam: "aleja", els: [pz("barca", { y: 720, escala: 0.8, dormido: false, balanceo: 1 })] },
  // la pantalla final (15 s sin voz): la tarjeta arriba y abajo espacio libre para los elementos de fin de YouTube
  { f: "fin", fondo: "relato-sagrado", cam: "quieto", els: [pz("suscribir", { canal: "@tiempoparaDios", escala: 0.9, y: 190, entra: "aparece", pulsa: 1 }), globo("Gracias por acompañarnos", { y: 330, tamano: 40, en: 0.6, halo: "#fff1c4" })] },
];
p.pantallaFinal = 15;

// ---------------------------------------------------------------- a proyecto.json
const escenas = [{ nombre: "video", tomas: [] }];
tomas.forEach((t, i) => {
  const fin = i < tomas.length - 1 ? ini(tomas[i + 1].f) : T.duracion + (p.pantallaFinal || 0), d = Math.max(1, fin - ini(t.f));
  // lo que no tiene un momento propio (en) ya está en el cuadro al cortar: sin fundido de entrada
  const dibujo = { fondo: t.fondo, camara: cam(t.cam || "acerca", d, t.x ?? 960), elementos: t.els.map((e) => (e.en === undefined && e.entra === "aparece" ? { ...e, entra: "ninguna" } : { ...e })) };
  if (t.fondoOpts) dibujo.fondoOpts = t.fondoOpts;
  if (t.fondoAnim) dibujo.fondoAnim = t.fondoAnim;
  escenas[0].tomas.push({ desde: t.f === 1 ? 0 : t.f, dibujo });
});
p.escenas = escenas;
writeFileSync(join(DIR, "proyecto.json"), JSON.stringify(p, null, 2) + "\n");
console.log(`${tomas.length} tomas`);
