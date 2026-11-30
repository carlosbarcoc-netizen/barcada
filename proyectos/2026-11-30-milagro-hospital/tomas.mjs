// Las tomas de «La historia de fe real que desconcertó a los médicos en el hospital» (16:9, estilo relato).
// Genera proyecto.json → escenas. node proyectos/2026-11-30-milagro-hospital/tomas.mjs   (después: node barcada.mjs tomas <proyecto>)
// Una toma por frase (casi siempre): `f` es el número de frase donde empieza; los tiempos dentro de la toma van en
// segundos desde que empieza. Solo piezas que ya existen (relato + algunas del 2D: celular, pulso, cerebro, lupa, laptop).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const p = JSON.parse(readFileSync(join(DIR, "proyecto.json"), "utf8"));
const T = JSON.parse(readFileSync(join(DIR, "voz", "tiempos.json"), "utf8"));
const ini = (n) => (n === "fin" ? T.duracion : T.frases[n - 1].inicio);

// ---------------------------------------------------------------- personajes
const VALERIA = { vestuario: "mujer", color: "#5a8ac0", pelo: "#2a1810" };
const LILIANA = { vestuario: "mujer", color: "#8a5a7a", pelo: "#3a2416" };
const CARLO = { vestuario: "campesino", barba: "no", color: "#d04a46", pelo: "#3a2416" };
const MEDICO = { vestuario: "campesino", barba: "no", color: "#eef2f5", pelo: "#3a2a20" };
const MEDICA = { vestuario: "mujer", color: "#eef2f5", pelo: "#5a3a20" };
const PACIENTE = { vestuario: "mujer", color: "#dfe8ee", pelo: "#2a1810", pose: "esconde" };
const CURA = { vestuario: "campesino", barba: "gris", color: "#2a2a30" };   // los teólogos y cardenales: sotana oscura

// ---------------------------------------------------------------- piezas y cámaras
const fig = (v, o = {}) => ({ pieza: "figura", ...(typeof v === "string" ? { vestuario: v } : v), x: 960, y: 480, escala: 1.6, entra: "aparece", dura: 0.8, ...o });
const medio = (v, o = {}) => fig(v, { y: 610, escala: 2.3, ...o });
const cerca = (v, o = {}) => fig(v, { y: 800, escala: 3.2, ...o });
const pz = (pieza, o = {}) => ({ pieza, x: 960, y: 540, entra: "aparece", dura: 0.8, ...o });
// (la cámara se acerca hasta un 14 %: lo que va arriba baja hasta y 280 para que no se corte)
const arriba = (e) => ({ ...e, y: Math.max(e.y, 280) });
const globo = (texto, o = {}) => arriba(pz("globo", { texto, y: 280, tamano: 46, entra: "rebote", dura: 0.5, ...o }));
const dato = (o = {}) => arriba(pz("dato", { y: 860, tamano: 96, entra: "rebote", dura: 0.5, ...o }));
const doc = (titulo, lineas, o = {}) => pz("documento", { titulo, lineas, y: 560, escala: 0.95, ancho: 640, alto: 760, rot: -2, ...o });
const vela = (o = {}) => pz("vela", { x: 1460, y: 780, ...o });
const cel = (pantalla, o = {}) => pz("celular", { pantalla, encendida: 1, x: 1380, y: 520, escala: 1.1, ...o });
const latido = (o = {}) => pz("pulso", { titulo: "UCI · VALERIA", estado: "vivo", x: 1360, y: 330, escala: 0.85, ...o });
const cam = (tipo, d, x = 960, y = 540) => ({
  quieto: [[0, { zoom: 1.02, x, y }]],
  acerca: [[0, { zoom: 1, x, y }], [d, { zoom: 1.12, x, y }]],
  aleja: [[0, { zoom: 1.14, x, y }], [d, { zoom: 1, x, y }]],
  izq: [[0, { zoom: 1.1, x: x + 90, y }], [d, { zoom: 1.1, x: x - 90, y }]],
  der: [[0, { zoom: 1.1, x: x - 90, y }], [d, { zoom: 1.1, x: x + 90, y }]],
  baja: [[0, { zoom: 1.12, x, y: y - 70 }], [d, { zoom: 1.12, x, y: y + 70 }]],
  sube: [[0, { zoom: 1.12, x, y: y + 70 }], [d, { zoom: 1.12, x, y: y - 70 }]],
}[tipo]);
// la habitación de terapia intensiva: el cuarto en penumbra (sin chimenea), la ventana con la noche, la cama y Valeria acostada
const UCI = { ventana: 0.76, chimenea: -0.4 };
const cama = (o = {}, monitor = {}) => [pz("cama", { x: 760, y: 820, escala: 1.2, color: "#8aa8c0", entra: "ninguna" }), fig(PACIENTE, { x: 780, y: 760, escala: 1, rot: -90, cara: "serena", entra: "ninguna", ...o }), ...(monitor === false ? [] : [latido(monitor)])];
const uci = (els = [], o = {}, monitor = {}, cm = "acerca") => ({ fondo: "relato-casa", fondoOpts: UCI, cam: cm, els: [...cama(o, monitor), ...els] });
// Florencia de noche: la catedral con su cúpula y la plaza con faroles (velas)
const florencia = (els = [], cm = "der") => ({ fondo: "relato-noche", fondoOpts: { suelo: 734 }, cam: cm, els: [pz("fachada", { x: 960, y: 740, escala: 0.85, cupula: true, emblema: "cruz", luz: 0.5, entra: "ninguna" }), ...els] });
// el hospital por fuera: un edificio grande, sin cúpula, con la puerta encendida
const hospital = (els = [], cm = "acerca") => ({ fondo: "relato-noche", fondoOpts: { suelo: 734 }, cam: cm, els: [pz("fachada", { x: 960, y: 740, escala: 0.9, cupula: false, emblema: "ninguno", luz: 0.3, columnas: 8, entra: "ninguna" }), ...els] });
// Asís: el pueblo en el monte, de conventos blancos
const asis = (els = [], cm = "der") => ({ fondo: "relato-campo", cam: cm, els: [pz("convento", { x: 720, y: 600, escala: 1, entra: "ninguna" }), pz("convento", { x: 1180, y: 620, escala: 0.8, entra: "ninguna" }), pz("convento", { x: 1480, y: 640, escala: 0.6, entra: "ninguna" }), ...els] });
// la tumba de Carlo: la capilla en penumbra, la luz dorada, la cruz y las velas
const tumba = (els = [], cm = "acerca") => ({ fondo: "relato-sagrado", cam: cm, els: [pz("cruz", { x: 960, y: 330, escala: 0.7, material: "oro", brillo: 0.7, entra: "ninguna" }), vela({ x: 560, y: 820, escala: 0.9, entra: "ninguna" }), vela({ x: 1360, y: 820, escala: 0.9, entra: "ninguna" }), ...els] });
const consulta = (els = [], cm = "acerca") => ({ fondo: "relato-piedra", cam: cm, els: [...[560, 960, 1360].map((x, i) => fig(i === 1 ? MEDICA : MEDICO, { x, y: 560, escala: 1.4, cara: "atenta", entra: "ninguna" })), ...els] });
const cta = (n, el = []) => ({ f: n, fondo: "relato-noche", cam: "acerca", els: [pz("suscribir", { canal: "@tiempoparaDios", escala: 1.25, y: 520, entra: "rebote", params: { pulsa: [[1.5, 0], [4, 1]] } }), pz("resplandor", { y: 520, radio: 900, opacidad: 0.25, capa: -1 }), ...el] });
const plaza = (els = [], cm = "acerca", luces = 0.5) => ({ fondo: "relato-noche", fondoOpts: { suelo: 700 }, cam: cm, els: [pz("fachada", { x: 960, y: 720, escala: 0.9, cupula: true, emblema: "llaves", luz: 1, figura: "papa", brazos: 1, entra: "ninguna" }), pz("multitud", { x: 960, y: 690, ancho: 2300, alto: 420, luces, densidad: 0.7, entra: "ninguna" }), ...els] });

// ---------------------------------------------------------------- las tomas
const tomas = [
  // ===== el gancho
  { ...hospital([fig(VALERIA, { x: 560, y: 620, escala: 0.9, opacidad: 0.8, en: 0.6 })]), f: 1 },
  { ...uci([fig(MEDICO, { x: 1500, y: 600, escala: 1.3, cara: "preocupada", en: 0.4 })], {}, { x: 1200 }), f: 2 },
  { f: 3, fondo: "relato-rojo", cam: "acerca", els: [globo("Muy pocas posibilidades", { y: 420, tamano: 60, halo: "#ff7a5a", en: 0.3 })] },
  { f: 4, fondo: "relato-monasterio", cam: "acerca", els: [fig(LILIANA, { y: 560, escala: 1.5, cara: "preocupada", pose: "esconde" })] },
  { f: 5, fondo: "relato-monasterio", cam: "aleja", els: [fig(LILIANA, { y: 560, escala: 1.5, cara: "atenta" }), pz("resplandor", { x: 1500, y: 400, radio: 500, opacidad: 0.25, capa: -1, en: 2.5 })] },
  { ...asis([fig(LILIANA, { x: 400, y: 640, escala: 0.8, mueve: [[4.5, { x: 640, y: 620, escala: 0.75, rot: 0 }]] })]), f: 6 },
  { f: 7, fondo: "relato-noche", cam: "acerca", els: [cel("Hospital", { x: 960, y: 520, escala: 1.4 })] },
  { f: 8, fondo: "relato-madera", cam: "acerca", els: [doc("Informe médico", ["Valeria V.", "Florencia, 2022", "Trauma craneal grave"], { params: { progreso: [[0, 0], [3, 1]] } }), vela({ x: 1480 })] },
  { ...plaza([], "aleja", 0.3), f: 9 },
  { f: 10, fondo: "relato-madera", cam: "der", els: [dato({ texto: "2 de julio", x: 560, y: 360, tamano: 72, en: 0.6 }), dato({ texto: "8 de julio", x: 1360, y: 360, tamano: 72, en: 2 }), dato({ texto: "Florencia · Asís · Roma", y: 720, tamano: 60, en: 3.4 })] },
  { f: 11, fondo: "relato-pergamino", cam: "acerca", els: [dato({ texto: "2022", y: 540, tamano: 200, en: 2.4 })] },
  { f: 12, fondo: "relato-atardecer", cam: "acerca", els: [fig(VALERIA, { y: 560, escala: 1.6, cara: "feliz", brillo: 0.4 })] },
  cta(13),
  { ...florencia([], "aleja"), f: 14 },
  // ===== 1. Una noche en Florencia
  { f: 15, fondo: "relato-atardecer", cam: "acerca", els: [medio(VALERIA, { cara: "feliz", x: 820 }), globo("Valeria · Costa Rica", { x: 1360, y: 260, tamano: 44, en: 1.2 })] },
  { ...florencia([fig(VALERIA, { x: 420, y: 700, escala: 0.8 }), dato({ texto: "21 años", x: 1500, y: 220, tamano: 80, en: 0.8 })]), f: 16 },
  { ...florencia([fig(VALERIA, { x: 520, y: 700, escala: 0.8, cara: "feliz" }), fig({ vestuario: "mujer", color: "#c8704a" }, { x: 700, y: 710, escala: 0.75, cara: "feliz", en: 2 }), fig({ vestuario: "campesino", barba: "no", color: "#6a8a5a" }, { x: 1380, y: 710, escala: 0.75, cara: "feliz", en: 3 })], "izq"), f: 17 },
  { ...florencia([fig(VALERIA, { x: 300, y: 700, escala: 0.8, cara: "feliz", mueve: [[4.5, { x: 1600, y: 700, escala: 0.8, rot: 0 }]] })], "der"), f: 18 },
  { ...florencia([fig(VALERIA, { x: 400, y: 700, escala: 0.8, mueve: [[4, { x: 1300, y: 700, escala: 0.8, rot: 0 }]] }), dato({ texto: "2 de julio de 2022", y: 200, tamano: 72, en: 0.8 })], "acerca"), f: 19 },
  { f: 20, fondo: "relato-rojo", cam: "acerca", els: [fig(VALERIA, { y: 560, escala: 1.5, cara: "sorprendida", rot: -18 })] },
  { f: 21, fondo: "relato-rojo", cam: "acerca", els: [cerca(VALERIA, { cara: "sorprendida", rot: -40, y: 860 })] },
  { f: 22, fondo: "relato-rojo", cam: "aleja", els: [globo("No es un raspón", { x: 560, y: 360, tamano: 44, en: 0.3 }), globo("No es un susto", { x: 1360, y: 360, tamano: 44, en: 1.6 }), globo("Un segundo", { y: 680, tamano: 64, halo: "#ff7a5a", en: 3.4 })] },
  { ...hospital([dato({ texto: "Hospital Careggi", y: 200, tamano: 76, en: 3 })]), f: 23 },
  { f: 24, fondo: "relato-monasterio", cam: "acerca", els: [fig(MEDICO, { x: 760, y: 560, escala: 1.5, cara: "preocupada" }), fig(MEDICA, { x: 1160, y: 560, escala: 1.5, cara: "preocupada", en: 0.4 })] },
  { f: 25, fondo: "relato-noche", cam: "acerca", els: [pz("cerebro", { y: 480, escala: 1.6, brilla: 0.3 }), globo("Hemorragia", { y: 860, tamano: 56, halo: "#ff7a5a", en: 3 })] },
  { f: 26, fondo: "relato-rojo", cam: "acerca", els: [pz("cerebro", { y: 520, escala: 1.5, brilla: 0.2 })] },
  // ===== 2. Lo que dijeron los médicos
  { f: 27, fondo: "relato-monasterio", cam: "acerca", els: [fig(MEDICO, { x: 660, y: 560, escala: 1.4, pose: "senala" }), fig(MEDICA, { x: 960, y: 560, escala: 1.4 }), fig(MEDICO, { x: 1260, y: 560, escala: 1.4, pelo: "#8a8a8a" })] },
  { f: 28, fondo: "relato-madera", cam: "acerca", els: [doc("Craneotomía", ["urgente"], { params: { progreso: [[0, 0], [2, 1]] } }), vela({ x: 1480 })] },
  { f: 29, fondo: "relato-noche", cam: "acerca", els: [pz("cerebro", { x: 760, y: 520, escala: 1.4 }), globo("bajar la presión", { x: 1380, y: 520, tamano: 44, en: 3 })] },
  { ...uci([globo("para salvarle la vida", { x: 760, y: 200, tamano: 46, halo: "#fff1c4", en: 1.5 })]), f: 30 },
  { ...uci([dato({ texto: "Coma", x: 560, y: 220, tamano: 90, en: 2.5 })], {}, {}, "aleja"), f: 31 },
  { ...uci([], {}, { x: 1200, y: 380, escala: 1.1 }), f: 32 },
  { f: 33, fondo: "relato-monasterio", cam: "acerca", els: [fig(MEDICO, { x: 700, y: 560, escala: 1.5, cara: "atenta" }), fig(LILIANA, { x: 1220, y: 560, escala: 1.5, cara: "preocupada", en: 1.2 })] },
  { f: 34, fondo: "relato-rojo", cam: "acerca", els: [globo("Situación crítica", { y: 380, tamano: 58, halo: "#ff7a5a", en: 0.8 }), globo("Podría no sobrevivir", { y: 640, tamano: 58, halo: "#ff7a5a", en: 2.6 })] },
  { f: 35, fondo: "relato-monasterio", cam: "acerca", els: [cerca(LILIANA, { cara: "llora" })] },
  { f: 36, fondo: "relato-casa", fondoOpts: { ventana: 0.7, chimenea: 0.12 }, cam: "acerca", els: [fig(LILIANA, { x: 900, y: 600, escala: 1.4, cara: "preocupada" })] },
  { f: 37, fondo: "relato-atardecer", cam: "der", els: [pz("avion", { x: 400, y: 420, escala: 0.8, rumbo: "derecha", estela: true, mueve: [[5, { x: 1500, y: 360, escala: 0.6, rot: 0 }]] }), dato({ texto: "Costa Rica → Italia", y: 860, tamano: 64, en: 2.5 })] },
  { ...uci([fig(LILIANA, { x: 1450, y: 620, escala: 1.3, cara: "llora", en: 0.6 })], {}, { x: 1180 }), f: 38 },
  { ...uci([dato({ texto: "Día 1", x: 460, y: 220, tamano: 64, en: 0.4 }), dato({ texto: "Día 2", x: 760, y: 220, tamano: 64, en: 1.6 }), dato({ texto: "Día 3", x: 1060, y: 220, tamano: 64, en: 2.8 })]), f: 39 },
  { ...uci([], {}, {}, "aleja"), f: 40 },
  { f: 41, fondo: "relato-casa", fondoOpts: { ventana: 0.7, chimenea: 0.12 }, cam: "acerca", els: [fig(LILIANA, { x: 900, y: 600, escala: 1.4, cara: "preocupada", pose: "esconde" }), vela({ x: 1300, y: 800, escala: 0.8 })] },
  { f: 42, fondo: "relato-monasterio", cam: "acerca", els: [fig(MEDICO, { x: 760, y: 560, escala: 1.5, cara: "preocupada" }), fig(MEDICA, { x: 1160, y: 560, escala: 1.5, cara: "preocupada" })] },
  { f: 43, fondo: "relato-casa", fondoOpts: { ventana: 0.7, chimenea: 0.12 }, cam: "acerca", els: [fig(LILIANA, { x: 900, y: 600, escala: 1.4, cara: "serena", pose: "reza", brillo: 0.6, en: 3 })] },
  { f: 44, fondo: "relato-atardecer", cam: "acerca", els: [fig(LILIANA, { y: 560, escala: 1.4, cara: "atenta" })] },
  // ===== 3. Una madre en Asís
  { ...asis([dato({ texto: "Asís", y: 200, tamano: 90, en: 0.8 })]), f: 45 },
  { ...tumba([globo("Carlo Acutis", { y: 160, tamano: 52, en: 2.5 })]), f: 46 },
  { f: 47, fondo: "relato-noche", cam: "acerca", els: [medio(CARLO, { cara: "feliz" })] },
  { f: 48, fondo: "relato-pergamino", cam: "acerca", els: [pz("mapa", { escala: 1.3, y: 520, puntos: [[-0.5, -0.4], [0.25, 0.15]], semilla: 6, params: { progreso: [[0, 0], [1.5, 0.5], [3, 1]] } }), globo("Londres · 1991", { x: 520, y: 300, tamano: 36, en: 0.6 }), globo("Milán", { x: 1260, y: 560, tamano: 36, en: 3 })] },
  { f: 49, fondo: "relato-casa", fondoOpts: { ventana: 0.76, chimenea: 0.08 }, cam: "acerca", els: [fig(CARLO, { x: 760, y: 600, escala: 1.4, cara: "feliz" }), pz("oveja", { x: 1150, y: 740, escala: 0.6, mira: "izquierda", en: 2.5 }), pz("laptop", { x: 1500, y: 640, escala: 0.8, pantalla: "</>", en: 4.5 })] },
  { f: 50, fondo: "relato-casa", fondoOpts: { ventana: 0.76, chimenea: 0.08 }, cam: "acerca", els: [fig(CARLO, { x: 700, y: 600, escala: 1.4, cara: "atenta" }), pz("laptop", { x: 1240, y: 600, escala: 1.1, pantalla: "</>" })] },
  { f: 51, fondo: "relato-madera", cam: "aleja", els: [doc("Los milagros eucarísticos", ["del mundo"], { x: 700, escala: 0.8 }), pz("laptop", { x: 1360, y: 600, escala: 0.9, pantalla: "✚", en: 2 })] },
  { f: 52, fondo: "relato-sagrado", cam: "acerca", els: [medio(CARLO, { cara: "serena", x: 640, brillo: 0.6 }), globo("«La Eucaristía es mi", { x: 1280, y: 380, tamano: 42, en: 2.6, halo: "#fff1c4" }), globo("autopista al cielo»", { x: 1280, y: 520, tamano: 42, en: 4, halo: "#fff1c4" })] },
  { f: 53, fondo: "relato-casa", fondoOpts: UCI, cam: "acerca", els: [pz("cama", { x: 760, y: 820, escala: 1.2, color: "#b8a080", entra: "ninguna" }), fig(CARLO, { x: 780, y: 760, escala: 1, rot: -90, cara: "serena", pose: "esconde", entra: "ninguna" }), dato({ texto: "2006 · 15 años", x: 1400, y: 260, tamano: 72, en: 4 })] },
  { ...asis([pz("resplandor", { x: 720, y: 460, radio: 400, opacidad: 0.3, capa: -1 })], "acerca"), f: 54 },
  { ...tumba([pz("multitud", { x: 960, y: 720, ancho: 2300, alto: 360, luces: 0.6, densidad: 0.6, entra: "ninguna" })], "aleja"), f: 55 },
  { f: 56, fondo: "relato-pergamino", cam: "acerca", els: [pz("mapa", { escala: 1.3, y: 520, puntos: [[-0.55, 0.35]], semilla: 6, params: { progreso: [[0, 0], [2, 1]] } }), dato({ texto: "Beato · 2020", y: 200, tamano: 76, en: 1.4 }), globo("Brasil", { x: 560, y: 700, tamano: 40, en: 4 })] },
  { f: 57, fondo: "relato-sagrado", cam: "acerca", els: [dato({ texto: "1.º milagro ✓", x: 620, y: 420, tamano: 72, en: 0.6 }), dato({ texto: "2.º milagro ?", x: 1300, y: 640, tamano: 72, en: 3.6 })] },
  { ...asis([fig(LILIANA, { x: 400, y: 640, escala: 0.9, en: 0.4 })], "acerca"), f: 58 },
  { ...asis([fig(LILIANA, { x: 400, y: 640, escala: 0.9, mueve: [[6, { x: 680, y: 620, escala: 0.8, rot: 0 }]] }), dato({ texto: "8 de julio de 2022", y: 200, tamano: 72, en: 1.5 })], "der"), f: 59 },
  { ...tumba([fig(LILIANA, { y: 600, escala: 1.4, pose: "reza", cara: "serena", brillo: 0.6, en: 0.6 })]), f: 60 },
  { ...tumba([medio(LILIANA, { pose: "reza", cara: "llora", brillo: 0.5, y: 660 })]), f: 61 },
  { f: 62, fondo: "relato-madera", cam: "acerca", els: [doc("Carlo:", ["intercede", "por mi hija"], { params: { progreso: [[0, 0], [4, 1]] } }), vela({ x: 1480 })] },
  { ...tumba([doc("", [""], { y: 760, escala: 0.4, rot: -8 }), pz("resplandor", { y: 520, radio: 700, opacidad: 0.25, capa: -1, en: 2 })], "acerca"), f: 63 },
  cta(64, [globo("Amén", { x: 1500, y: 220, tamano: 52, halo: "#fff1c4", en: 3 })]),
  // ===== 4. La llamada
  { ...asis([cel("Hospital Careggi", { x: 1400, y: 460, escala: 1.1, en: 1 })], "acerca"), f: 65 },
  { f: 66, fondo: "relato-noche", cam: "acerca", els: [cel("Hospital Careggi", { x: 960, y: 520, escala: 1.5 })] },
  { f: 67, fondo: "relato-monasterio", cam: "acerca", els: [cerca(LILIANA, { cara: "preocupada" }), cel("Hospital Careggi", { x: 1460, y: 560, escala: 0.9 })] },
  { f: 68, fondo: "relato-sagrado", cam: "acerca", els: [cerca(LILIANA, { cara: "sorprendida" })] },
  { ...uci([globo("¡Está respirando sola!", { x: 760, y: 200, tamano: 50, halo: "#fff1c4", en: 1.2 })], {}, { titulo: "RESPIRA SOLA", x: 1360 }), f: 69 },
  { ...uci([pz("resplandor", { x: 780, y: 640, radio: 500, opacidad: 0.3, capa: -1, en: 1.5 })], { brillo: 0.6 }), f: 70 },
  { ...uci([], {}, {}, "aleja"), f: 71 },
  { ...uci([globo("Se mueve", { x: 560, y: 220, tamano: 46, en: 1.2 }), globo("Habla", { x: 1000, y: 220, tamano: 46, en: 3.4, halo: "#fff1c4" })], { cara: "atenta" }), f: 72 },
  { f: 73, fondo: "relato-sagrado", cam: "acerca", els: [cerca(VALERIA, { cara: "atenta", color: "#dfe8ee", brillo: 0.6 })] },
  // ===== 5. Lo que no se podía explicar
  { f: 74, fondo: "relato-noche", cam: "acerca", els: [pz("lupa", { y: 520, escala: 1.4 })] },
  { f: 75, fondo: "relato-noche", cam: "acerca", els: [pz("cerebro", { x: 760, y: 520, escala: 1.4 }), dato({ texto: "18 de julio", x: 1400, y: 300, tamano: 72, en: 0.6 }), dato({ texto: "Tomografía", x: 1400, y: 640, tamano: 64, en: 3 })] },
  { f: 76, fondo: "relato-monasterio", cam: "acerca", els: [fig(MEDICO, { x: 700, y: 560, escala: 1.5, cara: "atenta" }), pz("lupa", { x: 1200, y: 480, escala: 1.1 })] },
  { f: 77, fondo: "relato-sagrado", cam: "aleja", els: [pz("cerebro", { y: 500, escala: 1.6, brilla: 1 }), globo("Hemorragia: ya no está", { y: 900, tamano: 52, halo: "#fff1c4", en: 1.6 })] },
  { ...uci([fig(MEDICO, { x: 1520, y: 620, escala: 1.3, cara: "feliz", en: 2 })], { cara: "atenta" }, { titulo: "ALTA DE UCI", x: 1200 }), f: 78 },
  { f: 79, fondo: "relato-atardecer", cam: "acerca", els: [fig(VALERIA, { x: 760, y: 560, escala: 1.5, cara: "feliz", brazos: 0.6 }), fig(LILIANA, { x: 1180, y: 560, escala: 1.5, cara: "feliz", pose: "abraza", en: 2.5 })] },
  { f: 80, fondo: "relato-madera", cam: "acerca", els: [dato({ texto: "11 de agosto", y: 340, tamano: 80, en: 0.6 }), dato({ texto: "Rehabilitación", y: 640, tamano: 64, en: 2.6 })] },
  { f: 81, fondo: "relato-noche", cam: "acerca", els: [pz("reloj", { x: 700, y: 520, escala: 1.2 }), dato({ texto: "meses… años", x: 1350, y: 520, tamano: 72, en: 2.6 })] },
  { f: 82, fondo: "relato-atardecer", cam: "acerca", els: [pz("reloj", { x: 700, y: 520, escala: 1.2 }), dato({ texto: "1 semana", x: 1350, y: 520, tamano: 96, en: 0.8 })] },
  { f: 83, fondo: "relato-madera", cam: "acerca", els: [dato({ texto: "2 de septiembre de 2022", y: 540, tamano: 80, en: 1.6 })] },
  { ...asis([fig(VALERIA, { x: 380, y: 650, escala: 0.85, mueve: [[6, { x: 620, y: 630, escala: 0.8, rot: 0 }]] }), fig(LILIANA, { x: 260, y: 650, escala: 0.85, mueve: [[6, { x: 500, y: 630, escala: 0.8, rot: 0 }]] })], "der"), f: 84 },
  { ...tumba([fig(VALERIA, { x: 780, y: 600, escala: 1.3, pose: "reza", cara: "serena" }), fig(LILIANA, { x: 1140, y: 600, escala: 1.3, pose: "reza", cara: "feliz", en: 1.6 })]), f: 85 },
  { ...tumba([fig(VALERIA, { x: 780, y: 600, escala: 1.3, cara: "feliz", brillo: 0.6 }), fig(LILIANA, { x: 1140, y: 600, escala: 1.3, cara: "feliz", pose: "abraza", brillo: 0.6 })], "aleja"), f: 86 },
  // ===== 6. El examen de los médicos
  { f: 87, fondo: "relato-noche", cam: "acerca", els: [pz("lupa", { y: 520, escala: 1.2 }), globo("¿Lo sabías?", { y: 160, tamano: 46, en: 1 })] },
  { f: 88, fondo: "relato-piedra", cam: "acerca", els: [globo("Gratitud ≠ milagro", { y: 520, tamano: 64, en: 0.8 })] },
  { f: 89, fondo: "relato-madera", cam: "acerca", els: [pz("lupa", { x: 1200, y: 480, escala: 1.1 }), doc("Expediente", ["Valeria V."], { x: 720, escala: 0.8 })] },
  { f: 90, fondo: "relato-madera", cam: "der", els: [doc("Tomografías", [""], { x: 500, escala: 0.6, rot: -6 }), doc("Cirugía", [""], { x: 960, escala: 0.6, rot: 2, en: 2.5 }), doc("Terapia intensiva", [""], { x: 1420, escala: 0.6, rot: 5, en: 4.5 })] },
  { ...consulta([dato({ texto: "Consulta Médica · Roma", y: 180, tamano: 64, en: 3.5 })]), f: 91 },
  { ...consulta([globo("¿Hay explicación?", { y: 160, tamano: 48, en: 4 })], "aleja"), f: 92 },
  { f: 93, fondo: "relato-noche", cam: "acerca", els: [pz("cerebro", { x: 700, y: 520, escala: 1.3 }), globo("¿La ciencia puede explicarlo?", { x: 1300, y: 520, tamano: 42, en: 1.4 })] },
  { f: 94, fondo: "relato-madera", cam: "acerca", els: [pz("lista", { x: 960, y: 540, escala: 1.1, titulo: "Revisaron", items: ["La gravedad del golpe", "La rapidez", "Que fuera justo ese día"], params: { hechos: [[0, 0], [2, 1], [4, 2], [6, 3]] } })] },
  { ...consulta([globo("Sin explicación médica", { y: 160, tamano: 52, halo: "#fff1c4", en: 2.5 })]), f: 95 },
  { f: 96, fondo: "relato-piedra", cam: "der", els: [...[460, 760, 1060, 1360].map((x, i) => fig(CURA, { x: x + 60, y: 560, escala: 1.3, cara: "atenta", en: 0.3 + i * 0.6 }))] },
  { f: 97, fondo: "relato-piedra", cam: "acerca", els: [doc("¿Por la oración a Carlo?", [""], { x: 960, escala: 0.8 })] },
  { f: 98, fondo: "relato-madera", cam: "acerca", els: [doc("Decreto", ["23 de mayo de 2024", "Papa Francisco"], { params: { progreso: [[0, 0], [4, 1]] }, trazo: "cruz" }), vela({ x: 1480 })] },
  { f: 99, fondo: "relato-sagrado", cam: "acerca", els: [dato({ texto: "2.º milagro ✓", y: 420, tamano: 90, en: 3.5 }), globo("Valeria · Costa Rica", { y: 720, tamano: 46, en: 1.6 })] },
  { f: 100, fondo: "relato-puerta", cam: "acerca", els: [pz("resplandor", { y: 520, radio: 700, opacidad: 0.3, capa: -1, en: 0.8 })] },
  // ===== 7. Roma, 7 de septiembre
  { ...plaza([dato({ texto: "7 de septiembre de 2025", y: 120, tamano: 64, en: 1 })], "aleja"), f: 101 },
  { f: 102, fondo: "relato-sagrado", cam: "acerca", els: [medio(CARLO, { cara: "feliz", aureola: true }), globo("El primer santo millennial", { y: 140, tamano: 46, en: 0.8 })] },
  { ...plaza([], "der", 0.8), f: 103 },
  { ...plaza([fig(VALERIA, { x: 960, y: 900, escala: 0.9, brillo: 0.6, en: 2 })], "acerca", 0.6), f: 104 },
  { f: 105, fondo: "relato-sagrado", cam: "acerca", els: [medio(VALERIA, { cara: "serena", brillo: 0.7 }), globo("Oración universal · en español", { y: 140, tamano: 44, en: 4 })] },
  { f: 107, fondo: "relato-sagrado", cam: "aleja", els: [fig(VALERIA, { y: 560, escala: 1.6, cara: "feliz", brazos: 0.7, brillo: 0.8 })] },
  { ...plaza([fig(LILIANA, { x: 960, y: 900, escala: 0.9, cara: "llora", brillo: 0.5, en: 1 })], "acerca", 0.6), f: 108 },
  // ===== 8. Lo que nos deja
  { f: 109, fondo: "relato-atardecer", cam: "acerca", els: [pz("resplandor", { y: 560, radio: 600, opacidad: 0.25, capa: -1 }), globo("¿Qué nos deja?", { y: 520, tamano: 64, halo: "#fff1c4", en: 0.4 })] },
  { f: 110, fondo: "relato-sagrado", cam: "acerca", els: [dato({ texto: "1", y: 300, tamano: 110, en: 0.3 }), fig(MEDICO, { x: 700, y: 560, escala: 1.4, cara: "serena" }), fig(LILIANA, { x: 1220, y: 560, escala: 1.4, pose: "reza", cara: "serena" })] },
  { ...uci([fig(MEDICO, { x: 1500, y: 620, escala: 1.25, cara: "atenta" }), fig(LILIANA, { x: 260, y: 620, escala: 1.2, pose: "reza", cara: "serena", en: 4 })], {}, false), f: 111 },
  { ...consulta([globo("?", { y: 160, tamano: 80, en: 3 })]), f: 112 },
  { f: 113, fondo: "relato-casa", fondoOpts: { ventana: 0.7, chimenea: 0.1 }, cam: "acerca", els: [dato({ texto: "2", x: 560, y: 300, tamano: 110, en: 0.3 }), fig({ vestuario: "campesino", barba: "no", color: "#5a6f9a" }, { y: 600, escala: 1.4, pose: "reza", cara: "serena", brillo: 0.6 })] },
  { f: 114, fondo: "relato-madera", cam: "acerca", els: [doc("Carlo:", ["intercede", "por mi hija"], { brillo: 1 }), pz("resplandor", { y: 560, radio: 700, opacidad: 0.3, capa: -1, en: 2 })] },
  { f: 115, fondo: "relato-atardecer", cam: "acerca", els: [pz("resplandor", { y: 560, radio: 600, opacidad: 0.25, capa: -1 }), dato({ texto: "3", y: 540, tamano: 160, en: 0.4 })] },
  { ...tumba([dato({ texto: "15 años", y: 820, tamano: 80, en: 1.5 })], "aleja"), f: 116 },
  { f: 117, fondo: "relato-sagrado", cam: "acerca", els: [fig(CARLO, { x: 960, y: 420, escala: 1.2, cara: "serena", aureola: true, pose: "bendice" }), ...[400, 760, 1160, 1520].map((x, i) => fig(["mujer", "campesino", "mujer", "nino"][i], { x, y: 760, escala: 0.8, cara: "feliz", en: 2 + i * 0.5 }))] },
  { f: 118, fondo: "relato-sagrado", cam: "aleja", els: [globo("Una vida corta", { x: 640, y: 420, tamano: 52, en: 0.4 }), globo("≠ una vida pequeña", { x: 1280, y: 640, tamano: 52, halo: "#fff1c4", en: 2.8 })] },
  { f: 119, fondo: "relato-casa", fondoOpts: { ventana: 0.7, chimenea: 0.1 }, cam: "acerca", els: [fig({ vestuario: "campesino", barba: "no", color: "#5a6f9a" }, { x: 800, y: 600, escala: 1.4, cara: "atenta" }), cel("", { x: 1300, y: 560, escala: 0.8, encendida: 0 })] },
  { ...hospital([], "acerca"), f: 120 },
  { f: 121, fondo: "relato-noche", cam: "acerca", els: [globo("?", { y: 440, tamano: 120 })] },
  { f: 122, fondo: "relato-noche", cam: "aleja", els: [...[360, 720, 1200, 1560].map((x) => vela({ x, y: 720 })), fig({ vestuario: "campesino", barba: "no", color: "#5a6f9a" }, { x: 960, y: 560, escala: 1.3, pose: "reza", cara: "serena", brillo: 0.5 })] },
  { f: 123, fondo: "relato-madera", cam: "acerca", els: [doc("Mi petición", ["…"], { params: { progreso: [[0, 0], [5, 1]] } }), vela({ x: 1480 })] },
  { f: 124, fondo: "relato-noche", cam: "acerca", els: [pz("globos", { y: 380, ancho: 1500, alto: 520, textos: Array(14).fill("Amén"), tamano: 38, desde: [0, 400], params: { progreso: [[0, 0], [2.5, 1]] } }), pz("multitud", { x: 960, y: 760, ancho: 2300, alto: 320, luces: 0.6, densidad: 0.6, entra: "ninguna" })] },
  // ===== el cierre
  cta(125),
  { ...tumba([], "aleja"), f: 126 },
  { f: 127, fondo: "relato-sagrado", cam: "acerca", els: [fig(CARLO, { y: 520, escala: 1.6, cara: "serena", aureola: true, pose: "bendice", brillo: 0.6 })] },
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
  escenas[0].tomas.push({ desde: t.f === 1 ? 0 : t.f, dibujo });
});
p.escenas = escenas;
writeFileSync(join(DIR, "proyecto.json"), JSON.stringify(p, null, 2) + "\n");
console.log(`${tomas.length} tomas`);
