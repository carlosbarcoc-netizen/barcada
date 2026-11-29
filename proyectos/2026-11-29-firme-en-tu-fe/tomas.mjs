// Las tomas de «Firme en tu fe» (16:9, estilo relato). Genera proyecto.json → escenas.
// node proyectos/2026-11-29-firme-en-tu-fe/tomas.mjs   (después: node barcada.mjs tomas <proyecto>)
// `f` es donde empieza la toma: número de frase o "frase:palabra". Dentro, los tiempos van en segundos desde que empieza
// la toma o como "frase:palabra".
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cuando } from "../../nucleo/montaje.mjs";

const DIR = dirname(fileURLToPath(import.meta.url));
const p = JSON.parse(readFileSync(join(DIR, "proyecto.json"), "utf8"));
const T = JSON.parse(readFileSync(join(DIR, "voz", "tiempos.json"), "utf8"));
const ini = (f) => (f === "fin" ? T.duracion : cuando(T, f));
const CANAL = "@dulcepatriarca", LEMA = "Historias de fe para tu día a día";

// ---------------------------------------------------------------- personajes
const MATEO = "estudiante", MEDICO = "medico", ABUELA = "abuela", JULIAN = "companero", DANIEL = "joven", REY = "rey";
const DANIEL_VIEJO = { vestuario: "joven", barba: "blanca", pelo: "#dcd8d0", color: "#6a5a8a" };
const JOSE = { vestuario: "joven", color: "#c98a4a", pelo: "#3a2416" }, JOSE_GOB = { vestuario: "egipcio", pelo: "#3a2416" };
const EGIPCIA = "egipcia", AMIGO = (c) => ({ vestuario: "joven", color: c }), OTRO = { vestuario: "companero", color: "#4a8a5a", pelo: "#1a1410" };
// la altura del suelo de cada fondo: las figuras sin y se apoyan en él
const SUELO = { "relato-aula": 799, "relato-cuarto": 886, "relato-hospital": 842, "relato-terminal": 821, "relato-babilonia": 799, "relato-egipto": 842,
  "relato-carcel": 864, "relato-foso": 864, "relato-noche": 734, "relato-campo": 778, "relato-casa": 907, "relato-piedra": 900, "relato-sagrado": 860,
  "relato-rojo": 860, "relato-atardecer": 860, "relato-monasterio": 864 };

const fig = (v, o = {}) => ({ pieza: "figura", ...(typeof v === "string" ? { vestuario: v } : v), x: 960, escala: 1.6, entra: "aparece", dura: 0.8, ...o });
const medio = (v, o = {}) => fig(v, { y: 610, escala: 2.3, ...o });
const cerca = (v, o = {}) => fig(v, { y: 800, escala: 3.2, ...o });
const pz = (pieza, o = {}) => ({ pieza, x: 960, y: 540, entra: "aparece", dura: 0.8, ...o });
const globo = (texto, o = {}) => pz("globo", { texto, y: 150, tamano: 46, entra: "rebote", dura: 0.5, ...o });
const dato = (o = {}) => pz("dato", { y: 880, tamano: 90, entra: "rebote", dura: 0.5, ...o });
const doc = (titulo, lineas, o = {}) => pz("documento", { titulo, lineas, y: 560, escala: 0.95, ancho: 640, alto: 760, rot: -2, ...o });
const escribe = (a, b) => ({ progreso: [[a, 0], [b, 1]] });
const cel = (mensajes, o = {}) => pz("celular", { mensajes, escala: 1.6, y: 540, ...o });
const pupitre = (o = {}) => pz("pupitre", { y: 860, escala: 1.1, entra: "ninguna", ...o });
const cam = (tipo, d, x = 960, y = 540) => ({
  quieto: [[0, { zoom: 1.02, x, y }]],
  acerca: [[0, { zoom: 1, x, y }], [d, { zoom: 1.12, x, y }]],
  aleja: [[0, { zoom: 1.14, x, y }], [d, { zoom: 1, x, y }]],
  izq: [[0, { zoom: 1.1, x: x + 90, y }], [d, { zoom: 1.1, x: x - 90, y }]],
  der: [[0, { zoom: 1.1, x: x - 90, y }], [d, { zoom: 1.1, x: x + 90, y }]],
  baja: [[0, { zoom: 1.12, x, y: y - 70 }], [d, { zoom: 1.12, x, y: y + 70 }]],
  sube: [[0, { zoom: 1.12, x, y: y + 70 }], [d, { zoom: 1.12, x, y: y - 70 }]],
}[tipo]);
const cta = (f, a, b) => ({ f, fondo: "relato-sagrado", cam: "acerca", els: [pz("resplandor", { y: 520, radio: 900, opacidad: 0.25, capa: -1 }), pz("suscribir", { canal: CANAL, lema: LEMA, escala: 1.25, y: 520, entra: "rebote", params: { pulsa: [[a, 0], [b, 1]] } })] });
const clave = (n, texto, o = {}) => dato({ texto: `${n} · ${texto}`, y: 140, tamano: 70, ...o });
const jovenes = (o = {}) => [fig(DANIEL, { x: 600, ...o }), fig(AMIGO("#7a9a5a"), { x: 840, ...o }), fig(AMIGO("#5a7aaa"), { x: 1080, ...o }), fig(AMIGO("#aa6a5a"), { x: 1320, ...o })];

// ---------------------------------------------------------------- las tomas
const tomas = [
  // ===== el gancho
  { f: 1, fondo: "relato-casa", fondoOpts: { chimenea: 0.08, ventana: 0.85 }, cam: "acerca", els: [pz("mesa", { tipo: "legumbres", y: 880, escala: 1.3, entra: "ninguna" }), fig(MATEO, { x: 760, pose: "reza", y: 600, en: "1:inclinas" }), fig(JULIAN, { x: 1220, y: 600, cara: "feliz", pose: "senala", en: "1:ríe" })] },
  { f: 2, fondo: "relato-rojo", cam: "acerca", els: [cerca(MATEO, { cara: "preocupada" }), globo("el raro", { x: 400, y: 260, en: "2:raro", halo: "#ff7a5a" }), globo("el santurrón", { x: 1500, y: 360, en: "2:santurrón", halo: "#ff7a5a" }), globo("el fanático", { x: 520, y: 520, en: "2:fanático", halo: "#ff7a5a" })] },
  { f: 3, fondo: "relato-cuarto", cam: "acerca", els: [medio(MATEO, { cara: "preocupada", x: 820 }), globo("¿Vale la pena?", { x: 1400, y: 260, en: "3:vale" })] },
  { f: 4, fondo: "relato-campo", cam: "der", els: [pz("convento", { x: 520, y: 600, escala: 1 }), globo("solo el domingo", { x: 520, y: 200, en: "4:domingo", tamano: 40 }), fig(MATEO, { x: 760, mueve: [["4:demás", { x: 1400, y: 458, escala: 1.6 }]] })] },
  { f: 5, fondo: "relato-aula", cam: "acerca", els: [fig(MATEO, { en: 0.2 }), globo("Mateo", { y: 220, en: "5:mateo" })] },
  { f: 6, fondo: "relato-noche", cam: "aleja", els: [pz("multitud", { x: 960, y: 640, ancho: 2300, alto: 440, luces: 0.12, densidad: 0.7, banderas: 0, entra: "ninguna" })] },
  { f: "6:biblia", fondo: "relato-madera", cam: "acerca", els: [doc("La Biblia", ["Daniel", "José"], { params: escribe("6:biblia", "6:mismo") }), pz("vela", { x: 1460, y: 760 })] },
  { f: 7, fondo: "relato-sagrado", cam: "aleja", els: [dato({ texto: "5 claves", tamano: 130, y: 520, en: "7:cinco" }), fig(MATEO, { x: 400, y: 600, escala: 1.4, cara: "serena", en: "7:firme" })] },
  cta(8, "8:suscríbete", "8:gratis"),
  { f: 9, fondo: "relato-terminal", cam: "der", els: [] },
  // ===== 1. El primer examen
  { f: 10, fondo: "relato-aula", cam: "aleja", els: [fig(MATEO), dato({ texto: "18 años", en: "10:dieciocho" })] },
  { f: 11, fondo: "relato-campo", cam: "acerca", els: [pz("convento", { x: 1350, y: 600, escala: 0.9 }), fig(ABUELA, { x: 640 }), fig(MATEO, { x: 900, cara: "feliz" }), fig(ABUELA, { vestuario: "campesino", x: 400, barba: "gris", pelo: "#9a948c", cara: "feliz" })] },
  { f: 12, fondo: "relato-terminal", cam: "acerca", els: [fig(ABUELA, { x: 760, pose: "bendice", cara: "serena" }), fig(MATEO, { x: 1100, cara: "serena", pose: "reza", en: "12:cruz" })] },
  { f: 13, fondo: "relato-terminal", cam: "acerca", els: [medio(ABUELA, { x: 700, cara: "feliz" }), globo("«No te avergüences de quién eres, mijo»", { x: 1100, y: 170, tamano: 40, en: "13:avergüences" })] },
  { f: 14, fondo: "relato-aula", cam: "acerca", els: [fig(MATEO, { y: 560 }), pupitre(), dato({ texto: "Anatomía", y: 140, tamano: 70, en: "14:anatomía" })] },
  { f: 15, fondo: "relato-aula", cam: "acerca", els: [medio(MATEO, { y: 620, pose: "reza", params: { brillo: [["15:persignó", 0], ["15:vida", 0.8]] } }), pupitre({ y: 960, escala: 1.5 })] },
  { f: 16, fondo: "relato-aula", cam: "quieto", els: [fig(JULIAN, { x: 1350, y: 520, escala: 1.4, cara: "feliz", en: "16:risa" }), fig(OTRO, { x: 1600, y: 520, escala: 1.4, cara: "feliz", en: "16:risa" }), fig(MATEO, { x: 700, y: 570 }), pupitre({ x: 700 })] },
  { f: 17, fondo: "relato-aula", cam: "acerca", els: [medio(JULIAN, { x: 1300, cara: "feliz", pose: "senala" }), globo("«¿Le vas a pedir las respuestas a un santo?»", { x: 760, y: 200, tamano: 38, en: "17:respuestas", halo: "#ff7a5a" })] },
  { f: 18, fondo: "relato-rojo", cam: "acerca", els: [cerca(MATEO, { cara: "preocupada" })] },
  { f: 19, fondo: "relato-cuarto", cam: "aleja", els: [fig(MATEO, { x: 1000, cara: "preocupada" })] },
  { f: 20, fondo: "relato-cuarto", cam: "acerca", els: [medio(MATEO, { x: 700, cara: "preocupada" }), globo("¿Y si mi fe aquí no cabe?", { x: 1300, y: 200, en: "20:fe" })] },
  { f: 21, fondo: "relato-cuarto", cam: "quieto", els: [fig(ABUELA, { x: 420, opacidad: 0.55, en: "21:abuela" }), fig(MATEO, { cara: "preocupada" }), fig(MEDICO, { x: 1500, opacidad: 0.55, en: "21:médico" })] },
  // ===== 2. Un estudiante en Babilonia
  { f: 22, fondo: "relato-pergamino", cam: "acerca", els: [pz("mapa", { escala: 1.3, y: 520, puntos: [[-0.45, 0.15], [0.45, -0.05]], rutas: true, semilla: 7, params: escribe("22:daniel", "22:tierra") }), dato({ texto: "≈ 605 a. C.", en: "22:años" })] },
  { f: 23, fondo: "relato-babilonia", cam: "der", els: [fig("soldado", { x: 300 }), ...jovenes({ escala: 1.3 }).map((e) => ({ ...e, x: e.x - 200, mueve: [["23:jóvenes", { x: e.x + 80, escala: 1.3 }]] })), fig("soldado", { x: 1650 })] },
  { f: 24, fondo: "relato-madera", cam: "acerca", els: [doc("Libro de Daniel", ["Capítulo 1"], { params: escribe("24:cuenta", "24:daniel") }), pz("vela", { x: 1460, y: 760 })] },
  { f: 25, fondo: "relato-babilonia", cam: "acerca", els: [...jovenes(), pz("libros", { x: 960, y: 1000, escala: 0.7 }), dato({ texto: "3 años", y: 150, en: "25:tres" })] },
  { f: 26, fondo: "relato-piedra", cam: "acerca", els: [fig(REY, { x: 1450, y: 460, cara: "atenta" }), pz("mesa", { x: 960, y: 920, escala: 1.3 }), fig(DANIEL, { x: 500, y: 520, cara: "atenta" }), globo("Beltsasar", { x: 500, y: 150, en: "26:nombre" })] },
  { f: 27, fondo: "relato-piedra", cam: "acerca", els: [medio(REY, { x: 1250, pose: "senala", cara: "atenta" }), globo("«Ahora son de aquí»", { x: 640, y: 200, en: "27:ahora", halo: "#ff7a5a" })] },
  { f: 28, fondo: "relato-sagrado", cam: "acerca", els: [fig(DANIEL, { pose: "reza", y: 520, brillo: 0.6 }), globo("«propuso en su corazón»", { y: 130, en: "28:propuso", halo: "#fff1c4" })] },
  { f: 29, fondo: "relato-sagrado", cam: "acerca", els: [cerca(DANIEL, { cara: "serena", params: { brillo: [["29:dentro", 0], ["29:fuera", 1]] } })] },
  { f: 30, fondo: "relato-piedra", cam: "acerca", els: [fig("soldado", { x: 1300, y: 460, cara: "atenta" }), fig(DANIEL, { x: 700, y: 480, cara: "serena", pose: "reza" })] },
  { f: "30:prueba", fondo: "relato-piedra", cam: "acerca", els: [pz("mesa", { tipo: "legumbres", y: 900, escala: 1.4 }), fig(DANIEL, { x: 560, y: 470, cara: "feliz" }), dato({ texto: "10 días", y: 150, en: "30:diez" })] },
  { f: 31, fondo: "relato-babilonia", cam: "aleja", els: jovenes({ cara: "feliz", brillo: 0.5 }) },
  { f: 32, fondo: "relato-piedra", cam: "acerca", els: [medio(REY, { x: 700, cara: "sorprendida" }), dato({ texto: "× 10", x: 1350, y: 520, tamano: 180, en: "32:diez" })] },
  { f: 33, fondo: "relato-aula", cam: "acerca", els: [fig(DANIEL, { x: 640, cara: "serena", en: "33:daniel" }), fig(MATEO, { x: 1280, cara: "atenta", en: "33:estudió" }), pz("libros", { x: 960, y: 960, escala: 0.8 })] },
  { f: 34, fondo: "relato-sagrado", cam: "aleja", els: [pz("libros", { y: 780, escala: 1.1 }), pz("resplandor", { y: 500, radio: 700, capa: -1, opacidad: 0.4 }), globo("excelente de otra manera", { y: 230, en: "34:excelente#2", halo: "#fff1c4" })] },
  // ===== 3. La prueba que nadie ve
  { f: 35, fondo: "relato-aula", cam: "acerca", els: [fig(MATEO, { cara: "preocupada" }), fig(JULIAN, { x: 500, escala: 1.4, y: 520, cara: "feliz", pose: "senala", en: "35:burlas" }), fig(OTRO, { x: 1420, escala: 1.4, y: 520, cara: "feliz", en: "35:costumbre" })] },
  { f: 36, fondo: "relato-cuarto", cam: "acerca", els: [cel([{ de: "otro", texto: "Ahí va el padrecito" }, { de: "otro", texto: "San Mateo, ruega por nosotros" }, { de: "otro", texto: "jajaja" }], { params: escribe("36:padrecito", "36:curso") })] },
  { f: 37, fondo: "relato-aula", cam: "der", els: [fig(MATEO, { x: 600, cara: "feliz", mueve: [["37:seguir", { x: 1100, y: 479, escala: 1.6 }]] }), fig(MATEO, { x: 1100, cara: "atenta", entra: "ninguna", opacidad: 0, en: "37:viernes" })].slice(0, 1) },
  { f: 38, fondo: "relato-cuarto", cam: "acerca", els: [pz("libros", { x: 960, y: 760, escala: 1 }), dato({ texto: "Farmacología", y: 160, tamano: 80, en: "38:farmacología" })] },
  { f: 39, fondo: "relato-cuarto", cam: "acerca", els: [cel([{ de: "otro", texto: "Miren lo que conseguí" }], { archivo: "parcial_farmacologia.pdf", params: escribe("39:grupo", "39:archivo") }), globo("Filtradas", { x: 1450, y: 300, en: "39:filtradas", halo: "#ff7a5a" })] },
  { f: 40, fondo: "relato-cuarto", cam: "aleja", els: [pz("globos", { y: 420, ancho: 1600, alto: 600, tamano: 34, textos: ["✓ descargado", "✓ descargado", "✓ lo tengo", "✓ descargado", "✓ gracias", "✓ descargado", "✓ ya", "✓ descargado"], desde: [0, 300], params: escribe("40:minutos", "40:todos#2") })] },
  { f: 41, fondo: "relato-cuarto", cam: "acerca", els: [cel([{ de: "otro", texto: "Ábrelo, Mateo." }, { de: "otro", texto: "Nadie se va a enterar." }, { de: "otro", texto: "Todos lo tienen." }], { titulo: "Compañero", params: { progreso: [["41:ábrelo", 0.34], ["41:nadie", 0.34], ["41:nadie", 0.67], ["41:todos", 0.67], ["41:todos", 1]] } })] },
  { f: 42, fondo: "relato-cuarto", cam: "acerca", els: [medio(MATEO, { pose: "celular", cara: "preocupada" })] },
  { f: 43, fondo: "relato-campo", cam: "acerca", els: [pz("convento", { x: 1400, y: 600, escala: 0.8 }), fig(ABUELA, { x: 760, cara: "serena" }), fig({ vestuario: "campesino", barba: "gris", pelo: "#9a948c" }, { x: 1020 })] },
  { f: 44, fondo: "relato-cuarto", cam: "acerca", els: [cerca(MATEO, { cara: "atenta" }), globo("José", { x: 1500, y: 260, en: "44:josé", halo: "#fff1c4" })] },
  { f: 45, fondo: "relato-egipto", cam: "acerca", els: [fig(JOSE, { x: 760, cara: "atenta" }), fig("egipcio", { x: 1260, cara: "atenta", en: "45:potifar" }), globo("Potifar", { x: 1260, y: 160, en: "45:potifar", tamano: 40 })] },
  { f: 46, fondo: "relato-egipto", cam: "acerca", els: [fig(JOSE, { x: 700, cara: "preocupada", pose: "esconde" }), fig(EGIPCIA, { x: 1250, cara: "atenta", pose: "senala", en: "46:mujer" })] },
  { f: 47, fondo: "relato-rojo", cam: "acerca", els: [fig(JOSE, { x: 800, cara: "sorprendida" }), fig(EGIPCIA, { x: 1180, pose: "senala", cara: "atenta", mueve: [["47:ropa", { x: 1060, escala: 1.6 }]] })] },
  { f: 48, fondo: "relato-madera", cam: "acerca", els: [doc("Génesis", ["Capítulo 39"], { params: escribe("48:capítulo", "48:génesis") }), pz("vela", { x: 1460, y: 760 })] },
  { f: 49, fondo: "relato-sagrado", cam: "acerca", els: [medio(JOSE, { cara: "serena", brillo: 0.6 }), globo("«¿Cómo, pues, haría yo este grande mal,", { y: 110, tamano: 38, en: "49:cómo" }), globo("y pecaría contra Dios?»", { y: 230, tamano: 38, en: "49:pecaría", halo: "#fff1c4" })] },
  { f: 50, fondo: "relato-sagrado", cam: "quieto", els: [globo("«me pueden descubrir»", { y: 360, x: 620, tamano: 44, en: "50:descubrir", halo: "#8a8aa0" }), globo("«sería pecar contra Dios»", { y: 640, x: 1260, tamano: 52, en: "50:pecar", halo: "#fff1c4" })] },
  { f: 51, fondo: "relato-noche", cam: "aleja", els: [pz("resplandor", { y: 120, radio: 700 }), fig(MATEO, { escala: 1.2, y: 494, cara: "serena", brillo: 0.5 })] },
  { f: 52, fondo: "relato-egipto", cam: "der", els: [fig(JOSE, { x: 760, cara: "sorprendida", mueve: [["52:corriendo", { x: 1700, y: 522, escala: 1.6 }]] })] },
  { f: "52:acusaron", fondo: "relato-rojo", cam: "acerca", els: [fig(JOSE, { cara: "preocupada", pose: "esconde" }), pz("senalar", { x: 700, y: 400, escala: 1.2, rot: 0, entra: "izquierda" }), pz("senalar", { x: 1220, y: 460, escala: 1.2, rot: 180, entra: "derecha", en: 0.4 })] },
  { f: 53, fondo: "relato-carcel", cam: "acerca", els: [fig(JOSE, { x: 760, cara: "preocupada" }), dato({ texto: "años", y: 160, en: "53:años" })] },
  { f: 54, fondo: "relato-carcel", cam: "acerca", els: [fig(JOSE, { x: 760, pose: "reza", params: { brillo: [["54:dios", 0], ["54:cárcel", 1]] } })] },
  { f: "54:salió", fondo: "relato-egipto", cam: "aleja", els: [fig(JOSE_GOB, { cara: "feliz", escala: 1.8, brillo: 0.6 }), pz("resplandor", { y: 360, radio: 700, capa: -1, opacidad: 0.4 })] },
  { f: 55, fondo: "relato-cuarto", cam: "acerca", els: [cel([{ de: "otro", texto: "Miren lo que conseguí" }], { archivo: "parcial_farmacologia.pdf", params: { borrado: [["55:borró", 0], ["55:abrirlo", 1]] } })] },
  { f: "55:estudió", fondo: "relato-cuarto", cam: "acerca", els: [medio(MATEO, { x: 760, cara: "atenta" }), pz("libros", { x: 1350, y: 900, escala: 0.9 }), dato({ texto: "3:00 a. m.", x: 1350, y: 200, en: "55:tres" })] },
  // ===== 4. El precio
  { f: 56, fondo: "relato-aula", cam: "acerca", els: [fig(MATEO, { y: 560, cara: "atenta" }), pupitre(), globo("el mismo examen", { y: 180, en: "56:exactamente" })] },
  { f: 57, fondo: "relato-madera", cam: "acerca", els: [doc("Notas · Farmacología", ["Andrea ........ 19", "Luis ............. 20", "Sofía ........... 19", "Pedro ........... 20", "Julián .......... 20"], { params: escribe("57:notas", "57:altísimas") })] },
  { f: 58, fondo: "relato-madera", cam: "acerca", els: [doc("Notas · Farmacología", ["Andrea ........ 19", "Luis ............. 20", "Sofía ........... 19", "Pedro ........... 20", "Julián .......... 20", "Mateo ........... 12"]), dato({ texto: "aprobó", x: 1500, y: 860, en: "58:aprobó" })] },
  { f: 59, fondo: "relato-aula", cam: "acerca", els: [medio(JULIAN, { x: 1300, cara: "feliz", pose: "senala" }), globo("«¿Ves? Tu santo no te ayudó mucho»", { x: 760, y: 200, tamano: 40, en: "59:ves", halo: "#ff7a5a" })] },
  { f: 60, fondo: "relato-noche", cam: "aleja", els: [fig(MATEO, { escala: 1, y: 534, cara: "preocupada" })] },
  { f: 61, fondo: "relato-cuarto", cam: "acerca", els: [medio(MATEO, { pose: "celular", cara: "preocupada" }), globo("Abuela", { x: 1450, y: 260, en: "61:abuela", tamano: 40 })] },
  { f: 62, fondo: "relato-casa", fondoOpts: { chimenea: 0.15, ventana: 0.82 }, cam: "acerca", els: [medio(ABUELA, { x: 900, cara: "feliz", brillo: 0.4 })] },
  { f: "62:mijo", fondo: "relato-madera", cam: "acerca", els: [doc("", ["Dios no te pidió", "que ganes todas.", "", "Te pidió que", "no te pierdas tú."], { params: escribe("62:mijo", "62:tú"), rot: 1 }), pz("cruz", { x: 1450, y: 600, escala: 0.6 })] },
  { f: 63, fondo: "relato-babilonia", cam: "acerca", els: [fig(DANIEL_VIEJO, { cara: "serena" })] },
  { f: 64, fondo: "relato-piedra", cam: "acerca", els: [fig(REY, { x: 600, y: 460, cara: "atenta" }), doc("Ley del rey", ["Nadie ore a nadie", "más que al rey."], { x: 1300, escala: 0.75, rot: 3, params: escribe("64:ley", "64:rey#2") }), dato({ texto: "30 días", x: 1300, y: 900, en: "64:treinta" })] },
  { f: 65, fondo: "relato-casa", fondoOpts: { chimenea: 0.05, ventana: 0.72 }, cam: "acerca", els: [fig(DANIEL_VIEJO, { x: 1000, y: 507, pose: "reza", params: { brillo: [["65:ventanas", 0], ["65:día", 0.9]] } }), dato({ texto: "3 veces al día", x: 560, y: 160, tamano: 70, en: "65:tres" })] },
  { f: "65:provocar", fondo: "relato-casa", fondoOpts: { chimenea: 0.05, ventana: 0.72 }, cam: "acerca", els: [medio(DANIEL_VIEJO, { x: 760, cara: "serena", brillo: 0.6 })] },
  { f: 66, fondo: "relato-foso", cam: "baja", els: [pz("leon", { x: 440, y: 900, escala: 1 }), pz("leon", { x: 1500, y: 920, escala: 1, mira: "derecha" }), fig(DANIEL_VIEJO, { y: 500, pose: "reza", cara: "serena" })] },
  { f: "66:mañana", fondo: "relato-foso", fondoOpts: { amanecer: 1 }, cam: "aleja", els: [pz("leon", { x: 440, y: 900, escala: 1 }), pz("leon", { x: 1500, y: 920, escala: 1, mira: "derecha" }), fig(DANIEL_VIEJO, { y: 500, cara: "feliz", brillo: 0.8, brazos: 0.6 })] },
  { f: 67, fondo: "relato-sagrado", cam: "acerca", els: [fig("jesus", { y: 470, pose: "bendice" }), globo("«Bienaventurados sois cuando por mi causa os vituperen»", { y: 950, tamano: 36, en: "67:bienaventurados", halo: "#fff1c4" })] },
  { f: 68, fondo: "relato-sagrado", cam: "acerca", els: [globo("si", { x: 640, y: 480, tamano: 90, en: "68:si", halo: "#8a8aa0" }), globo("cuando", { x: 1240, y: 480, tamano: 120, en: "68:cuando", halo: "#fff1c4" })] },
  { f: 69, fondo: "relato-noche", cam: "aleja", els: [fig(DANIEL, { x: 600, cara: "feliz" }), fig(MATEO, { x: 960, cara: "feliz", brillo: 0.5 }), fig(JOSE, { x: 1320, cara: "feliz" })] },
  // ===== 5. La noche del hospital
  { f: 70, fondo: "relato-hospital", cam: "acerca", els: [fig(MEDICO, { x: 700, cara: "atenta", mueve: [["70:hospital", { x: 960, y: 522, escala: 1.6 }]] }), dato({ texto: "2 años después", y: 150, tamano: 70, en: "70:años" })] },
  { f: 71, fondo: "relato-aula", cam: "acerca", els: [medio(JULIAN, { cara: "feliz", pose: "senala" }), globo("Julián", { x: 1450, y: 220, en: "71:julián" })] },
  { f: 72, fondo: "relato-hospital", cam: "acerca", els: [fig(JULIAN, { x: 1000, y: 470, escala: 0.9, pose: "cabeza", cara: "preocupada" }), fig(MEDICO, { x: 420, cara: "sorprendida", en: "72:encontró" })] },
  { f: 73, fondo: "relato-hospital", cam: "acerca", els: [medio(JULIAN, { pose: "cabeza", cara: "llora" })] },
  { f: 74, fondo: "relato-hospital", cam: "acerca", els: [fig(JULIAN, { x: 700, pose: "cabeza", cara: "llora" }), dato({ texto: "Cuidados intensivos", x: 1300, y: 300, tamano: 64, en: "74:cuidados" })] },
  { f: 75, fondo: "relato-hospital", cam: "acerca", els: [fig(JULIAN, { x: 1100, cara: "preocupada" }), fig(MEDICO, { x: 760, cara: "serena" }), pz("cafe", { x: 900, y: 600, escala: 0.6, en: "75:café" })] },
  { f: 76, fondo: "relato-hospital", cam: "acerca", els: [medio(JULIAN, { x: 1250, cara: "preocupada" }), globo("«Mateo… ¿tú todavía rezas?»", { x: 700, y: 200, en: "76:rezas" })] },
  { f: 77, fondo: "relato-hospital", cam: "acerca", els: [medio(MEDICO, { x: 700, cara: "serena" }), globo("«Sí»", { x: 1250, y: 260, tamano: 80, en: "77:sí", halo: "#fff1c4" })] },
  { f: 78, fondo: "relato-hospital", cam: "acerca", els: [cerca(JULIAN, { cara: "llora" }), globo("«¿Puedes rezar por mi papá?»", { x: 960, y: 140, en: "78:puedes" })] },
  { f: 79, fondo: "relato-hospital", cam: "aleja", els: [fig(MEDICO, { x: 800, pose: "reza", brillo: 0.6 }), fig(JULIAN, { x: 1120, pose: "reza", en: "79:inclinaron", params: { brillo: [["79:inclinaron", 0], ["79:cabeza", 0.6]] } }), dato({ texto: "3:00 a. m.", y: 150, en: "79:tres" })] },
  { f: "79:gesto", fondo: "relato-aula", cam: "quieto", els: [fig(MATEO, { x: 700, y: 560, pose: "reza", opacidad: 0.8 }), pupitre({ x: 700 }), fig(JULIAN, { x: 1350, y: 520, escala: 1.4, cara: "feliz", opacidad: 0.8 })] },
  { f: 80, fondo: "relato-atardecer", cam: "acerca", els: [fig(JULIAN, { x: 1080, y: 540, cara: "serena" }), fig(MEDICO, { x: 780, y: 540, cara: "feliz" })] },
  { f: 81, fondo: "relato-atardecer", cam: "acerca", els: [medio(JULIAN, { x: 1350, cara: "serena" }), globo("«Siempre me burlé de ti.", { x: 700, y: 170, tamano: 40, en: "81:siempre" }), globo("Pero tú fuiste el primero en quien pensé»", { x: 700, y: 300, tamano: 36, en: "81:primero" })] },
  { f: 82, fondo: "relato-noche", cam: "acerca", els: [pz("multitud", { x: 960, y: 620, ancho: 2300, alto: 460, luces: 0, densidad: 0.6, banderas: 0, entra: "ninguna" }), fig(MEDICO, { y: 420, escala: 1.4, brillo: 0.9, en: "82:necesita" })] },
  { f: 83, fondo: "relato-sagrado", cam: "acerca", els: [fig("jesus", { y: 470, pose: "bendice" }), globo("«Así alumbre vuestra luz delante de los hombres»", { y: 950, tamano: 38, en: "83:alumbre", halo: "#fff1c4" })] },
  { f: 84, fondo: "relato-noche", cam: "acerca", els: [pz("vela", { y: 640, escala: 1.6 })] },
  { f: "84:oscuridad", fondo: "relato-noche", cam: "aleja", els: [pz("vela", { y: 640, escala: 1.3 }), ...[380, 640, 1280, 1540].map((x, i) => fig("silueta", { x, y: 494, escala: 1.2, en: 0.3 + i * 0.3 }))] },
  // ===== 6. Cinco claves
  { f: 85, fondo: "relato-pergamino", cam: "acerca", els: [doc("Cinco claves", ["1. Decide antes", "2. Sé excelente", "3. Mansedumbre", "4. No camines solo", "5. Acepta el costo"], { rot: 0 })] },
  { f: 86, fondo: "relato-sagrado", cam: "acerca", els: [clave(1, "Decide antes", { en: "86:primera" }), fig(DANIEL, { y: 560, pose: "reza", brillo: 0.6 })] },
  { f: "86:noche", fondo: "relato-cuarto", cam: "acerca", els: [medio(MATEO, { pose: "celular", cara: "preocupada" }), dato({ texto: "11:00 p. m.", x: 1450, y: 200, en: "86:once" })] },
  { f: 87, fondo: "relato-aula", cam: "acerca", els: [clave(2, "Sé excelente", { en: "87:segunda" }), fig(MATEO, { y: 560, cara: "atenta" }), pupitre(), pz("libros", { x: 1450, y: 900, escala: 0.6 })] },
  { f: 88, fondo: "relato-madera", cam: "acerca", els: [doc("Colosenses 3, 23", ["Todo lo que hagan,", "háganlo de corazón,", "como para el Señor."], { params: escribe("88:todo", "88:señor") })] },
  { f: 89, fondo: "relato-piedra", cam: "acerca", els: [clave(3, "Mansedumbre", { en: "89:tercera" }), fig(MATEO, { y: 520, cara: "serena" })] },
  { f: 90, fondo: "relato-madera", cam: "acerca", els: [doc("1 Pedro 3, 15", ["Siempre listos", "para explicar", "su esperanza…", "con mansedumbre", "y reverencia."], { params: escribe("90:listos", "90:reverencia") })] },
  { f: 91, fondo: "relato-piedra", cam: "acerca", els: [fig(REY, { x: 1300, y: 460, cara: "atenta" }), fig(DANIEL, { x: 650, y: 480, pose: "reza", cara: "serena" })] },
  { f: 92, fondo: "relato-babilonia", cam: "acerca", els: [clave(4, "No camines solo", { en: "92:cuarta" }), ...jovenes({ cara: "feliz" })] },
  { f: "92:busca", fondo: "relato-terminal", cam: "acerca", els: [fig(ABUELA, { x: 760, cara: "feliz", pose: "reza" }), fig(MATEO, { x: 1100, cara: "feliz", pose: "reza" })] },
  { f: 93, fondo: "relato-rojo", cam: "acerca", els: [clave(5, "Acepta el costo", { en: "93:quinta" }), fig(MATEO, { y: 520, pose: "esconde", cara: "preocupada" })] },
  { f: 94, fondo: "relato-carcel", cam: "acerca", els: [fig(JOSE, { x: 760, cara: "serena", pose: "reza" })] },
  { f: "94:mateo", fondo: "relato-madera", cam: "acerca", els: [doc("Notas · Farmacología", ["Mateo ........... 12"], { escala: 0.9 })] },
  { f: 95, fondo: "relato-sagrado", cam: "aleja", els: [medio(MATEO, { cara: "serena", params: { brillo: [["95:ganar", 0], ["95:mismo", 1]] } })] },
  // ===== el cierre
  { f: 96, fondo: "relato-hospital", cam: "acerca", els: [fig(MEDICO, { cara: "serena", pose: "reza", brillo: 0.5 }), globo("Hoy", { x: 1450, y: 220, en: "96:hoy" })] },
  { f: "96:nadie", fondo: "relato-hospital", cam: "aleja", els: [fig(MEDICO, { cara: "feliz" }), fig(OTRO, { vestuario: "medico", x: 1350, y: 482, escala: 1.3, cara: "serena", pelo: "#7a4a24" }), fig({ vestuario: "medico", pelo: "#141010", largo: true }, { x: 560, y: 482, escala: 1.3, cara: "feliz" })] },
  { f: 97, fondo: "relato-terminal", cam: "acerca", els: [fig(ABUELA, { x: 760, pose: "bendice", cara: "serena" }), fig(MATEO, { x: 1100, pose: "reza", cara: "serena" }), globo("«No te avergüences de quién eres»", { y: 160, tamano: 42, en: "97:avergüences" })] },
  { f: 98, fondo: "relato-madera", cam: "acerca", els: [doc("Romanos 1, 16", ["No me avergüenzo", "del evangelio."], { params: escribe("98:avergüenzo", "98:evangelio") }), pz("cruz", { x: 1460, y: 600, escala: 0.6 })] },
  { f: 99, fondo: "relato-noche", cam: "acerca", els: [fig({ vestuario: "campesino", color: "#5a6a7a" }, { x: 480, y: 494, escala: 1.2, en: "99:trabajo" }), fig(MATEO, { x: 960, y: 494, escala: 1.2, en: "99:universidad" }), fig("mujer", { x: 1440, y: 494, escala: 1.2, en: "99:familia" }),
    globo("trabajo", { x: 480, y: 180, tamano: 36, en: "99:trabajo" }), globo("universidad", { x: 960, y: 180, tamano: 36, en: "99:universidad" }), globo("familia", { x: 1440, y: 180, tamano: 36, en: "99:familia" })] },
  { f: 100, fondo: "relato-sagrado", cam: "aleja", els: [fig(ABUELA, { x: 600, cara: "feliz" }), fig(MEDICO, { x: 960, cara: "feliz", brillo: 0.7 }), fig(JULIAN, { x: 1320, cara: "feliz" })] },
  { f: 101, fondo: "relato-noche", cam: "acerca", els: [pz("globos", { y: 440, ancho: 1600, alto: 640, tamano: 34, textos: ["A mí me pasó en el trabajo", "Me dijeron fanático", "En mi familia", "Seguí firme", "Yo también", "Gracias por esto", "En la universidad", "Dios es fiel"], desde: [0, 400], params: escribe("101:cuéntame", "101:necesita") })] },
  cta(102, "102:suscríbete", "102:hoy"),
  { f: 103, fondo: "relato-sagrado", cam: "aleja", els: [pz("cruz", { y: 420, escala: 1.1, material: "oro", brillo: 1 }), fig(MEDICO, { x: 560, y: 560, cara: "feliz" }), fig(ABUELA, { x: 1360, y: 560, cara: "feliz", pose: "bendice" })] },
  // la pantalla final (15 s sin voz): la tarjeta arriba y espacio libre abajo para los elementos de fin de YouTube
  { f: "fin", fondo: "relato-sagrado", cam: "quieto", els: [pz("suscribir", { canal: CANAL, lema: LEMA, escala: 0.9, y: 190, entra: "aparece", pulsa: 1 }), globo("Gracias por acompañarnos", { y: 330, tamano: 40, en: 0.6, halo: "#fff1c4" })] },
];
p.pantallaFinal = 15;

// ---------------------------------------------------------------- a proyecto.json
const escenas = [{ nombre: "video", tomas: [] }];
tomas.forEach((t, i) => {
  const a = ini(t.f), fin = i < tomas.length - 1 ? ini(tomas[i + 1].f) : T.duracion + (p.pantallaFinal || 0), d = Math.max(1, fin - a);
  if (fin - a < 1.5 && t.f !== "fin") console.warn(`toma ${i + 1} (${t.f}): ${(fin - a).toFixed(1)} s`);
  const els = t.els.map((e) => {
    const o = { ...e };
    if (o.pieza === "figura" && o.y === undefined) o.y = (SUELO[t.fondo] ?? 860) - 200 * (o.escala ?? 1) * (o.vestuario === "nino" ? 0.72 : 1);
    // lo que no tiene un momento propio (en) ya está en el cuadro al cortar
    if (o.en === undefined && o.entra === "aparece") o.entra = "ninguna";
    // el movimiento: cada destino con todos sus valores (sin rot, el giro queda indefinido y la pieza no se dibuja)
    if (o.mueve) o.mueve = o.mueve.map(([r, v]) => [r, { x: o.x, escala: o.escala ?? 1, rot: 0, ...v, y: v.y ?? o.y }]);
    return o;
  });
  const dibujo = { fondo: t.fondo, camara: cam(t.cam || "acerca", d), elementos: els };
  if (t.fondoOpts) dibujo.fondoOpts = t.fondoOpts;
  escenas[0].tomas.push({ desde: t.f === 1 ? 0 : t.f, dibujo });
});
p.escenas = escenas;
writeFileSync(join(DIR, "proyecto.json"), JSON.stringify(p, null, 2) + "\n");
console.log(`${tomas.length} tomas`);
