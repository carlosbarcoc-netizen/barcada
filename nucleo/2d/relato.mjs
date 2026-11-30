// Barcada · el estilo «relato» (guias/relato.md): ilustración vectorial limpia, SIN contornos, con volumen de degradados
// suaves e iluminada como una película (una luz cálida con brillo difuso sobre un ambiente más oscuro, desenfoque de
// profundidad). Aquí están sus fondos, sus piezas, su acabado y sus subtítulos dibujados dentro del cuadro.
//
// En proyecto.json: "estilo": "2d", "look": "relato" (y casi siempre "formato": "16:9").
// Las piezas se usan como cualquier pieza 2D (guias/2d.md); sus parámetros están en PARAMETROS_RELATO.
import { ALTO, ANCHO, horizontal, sinTildes } from "../comun.mjs";
import { uid } from "./estilo.mjs";
import { esc, html } from "./juego.mjs";

const lim = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u ?? 0));
const suave = (u) => { u = lim(u); return u * u * (3 - 2 * u); };
const rebote = (u) => { u = lim(u); const c = 1.70158 * 1.3, c3 = c + 1; return 1 + c3 * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
// azar con semilla (siempre el mismo dibujo para la misma semilla)
const azar = (semilla = 1) => { let x = (semilla * 2654435761) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
const n1 = (v) => Number(v).toFixed(1);
// degradados
const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
// una luz: un círculo difuminado (el «bloom» del estilo)
const luz = (x, y, r, color, op = 0.6) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${color}" opacity="${op}" style="filter:blur(${Math.round(r * 0.55)}px)"/>`;
const alfa = (hex, a) => { const h = hex.replace("#", ""); const n = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return `rgba(${n.join(",")},${a})`; };
// aclarar (f > 1) u oscurecer (f < 1) un color hex
const tono = (hex, f) => { const h = hex.replace("#", ""), n = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return "#" + n.map((c) => Math.round(f >= 1 ? c + (255 - c) * (f - 1) : c * f).toString(16).padStart(2, "0")).join(""); };
// el contorno fino de los personajes (marrón casi negro)
const TINTA_R = "#24150e";
// la textura de manchas (líneas onduladas como de piedra o tela vieja): un patrón que se repite, id fijo «texRel»
const TEXTURA = (() => {
  const r = azar(77), T = 240;
  const celdas = Array.from({ length: 22 }, () => { const cx = r() * T, cy = r() * T, R = 14 + r() * 26, n = 8;
    const P = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, rr = R * (0.6 + r() * 0.6); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
    const m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2];
    let d = `M ${n1(m(0)[0])} ${n1(m(0)[1])}`; for (let i = 1; i <= n; i++) d += ` Q ${n1(P[i % n][0])} ${n1(P[i % n][1])} ${n1(m(i)[0])} ${n1(m(i)[1])}`;
    return `<path d="${d} Z" fill="none" stroke="#000" stroke-width="1.8"/>`; }).join("");
  return `<pattern id="texRel" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${celdas}</pattern>`;
})();

// ================================================================== FONDOS
// Todos a la medida del cuadro (9:16 o 16:9). suelo: la altura del suelo (por defecto, la de cada fondo).
const cielo = (id, stops) => `<defs>${lin(id, stops)}</defs><rect width="${ANCHO}" height="${ALTO}" fill="url(#${id})"/>`;
const estrellas = (n, alto, semilla = 3, t = 0, vivas = false) => {
  const r = azar(semilla);
  return Array.from({ length: n }, (_, i) => { const x = r() * ANCHO, y = r() * alto, s = 0.8 + r() * 1.8, f = r() * 6;
    const op = (0.25 + r() * 0.6) * (vivas ? 0.6 + 0.4 * Math.sin(t * 1.7 + f) : 1);
    return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(s)}" fill="#fff" opacity="${op.toFixed(2)}"/>`; }).join("");
};
const vetas = (x, y, w, h, n, color, semilla = 5, op = 0.18) => {
  const r = azar(semilla);
  return Array.from({ length: n }, () => { const x0 = x + r() * w, y0 = y + r() * h, l = 60 + r() * 220;
    return `<path d="M ${n1(x0)} ${n1(y0)} q ${n1(l * 0.3)} ${n1(-20 + r() * 40)} ${n1(l * 0.5)} ${n1(-10 + r() * 30)} t ${n1(l * 0.5)} ${n1(-15 + r() * 30)}" fill="none" stroke="${color}" stroke-width="${n1(1 + r() * 2.2)}" opacity="${op}"/>`; }).join("");
};
const area = () => (ANCHO * ALTO) / (1080 * 1920);

export const FONDOS_RELATO = {
  // la noche: cielo azul marino con estrellas y una plaza oscura (para fachadas, balcones, multitudes)
  "relato-noche": ({ t = 0, suelo = ALTO * 0.68 }) => cielo("rN", [[0, "#080b22"], [0.45, "#141a3e"], [1, "#2b2b52"]])
    + estrellas(Math.round(160 * area()), suelo * 0.85, 7, t)
    + luz(ANCHO / 2, suelo, ANCHO * 0.45, "#6a5a8a", 0.35)
    + `<defs>${lin("rNs", [[0, "#3a2c22"], [0.35, "#22180f"], [1, "#0e0906"]])}</defs><rect y="${n1(suelo)}" width="${ANCHO}" height="${n1(ALTO - suelo)}" fill="url(#rNs)"/>`
    + luz(ANCHO / 2, suelo + 60, ANCHO * 0.3, "#c98a4a", 0.25),
  // el atardecer sobre las nubes: azul marino → morado → naranja → melocotón, con nubes rosadas desenfocadas abajo
  "relato-atardecer": ({ t = 0, nubes = true }) => cielo("rA", [[0, "#141a3d"], [0.28, "#3d2a63"], [0.5, "#7d3f6e"], [0.68, "#e0795a"], [0.82, "#f5b088"], [1, "#f6d3bb"]])
    + luz(ANCHO * 0.5, ALTO * 0.72, ANCHO * 0.35, "#ffd9a0", 0.55)
    + (nubes ? (() => { const r = azar(11); return Array.from({ length: 14 }, (_, i) => { const x = (i / 13) * ANCHO * 1.2 - ANCHO * 0.1 + Math.sin(t * 0.2 + i) * 20, y = ALTO * (0.78 + r() * 0.2), rx = ANCHO * (0.12 + r() * 0.12), ry = rx * 0.45;
      return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${["#f3c3b4", "#eab0a6", "#f8d6c6", "#e6a39c"][i % 4]}" style="filter:blur(${Math.round(ry * 0.35)}px)"/>`
        + `<ellipse cx="${n1(x - rx * 0.2)}" cy="${n1(y - ry * 0.35)}" rx="${n1(rx * 0.5)}" ry="${n1(ry * 0.4)}" fill="#fff3e8" opacity="0.5" style="filter:blur(${Math.round(ry * 0.3)}px)"/>`; }).join(""); })() : ""),
  // la piedra cálida: un muro de mármol beige con pilastras y cornisa (para primeros planos de balcones y palacios)
  "relato-piedra": ({ suelo = ALTO }) => {
    const W = ANCHO, H = ALTO, pw = Math.min(W, H) * 0.12;
    const pil = (x) => `<rect x="${n1(x)}" y="${n1(H * 0.12)}" width="${n1(pw)}" height="${n1(H)}" fill="url(#rPp)"/>`
      + Array.from({ length: 4 }, (_, i) => `<rect x="${n1(x + pw * (0.15 + i * 0.2))}" y="${n1(H * 0.15)}" width="${n1(pw * 0.06)}" height="${n1(H)}" fill="#a88f6a" opacity="0.35"/>`).join("");
    return cielo("rP", [[0, "#d9c6a4"], [1, "#b09474"]])
      + `<defs>${lin("rPp", [[0, "#ecdcbc"], [0.5, "#d8c29c"], [1, "#b49a74"]], 0, 0, 1, 0)}</defs>`
      + vetas(0, 0, W, H, 40, "#8c7458", 5, 0.22)
      + `<rect width="${W}" height="${n1(H * 0.06)}" fill="#c8b18c"/><rect y="${n1(H * 0.06)}" width="${W}" height="${n1(H * 0.025)}" fill="#a48b68"/><rect y="${n1(H * 0.1)}" width="${W}" height="${n1(H * 0.015)}" fill="#e8d8b8"/>`
      + pil(W * 0.04) + pil(W - W * 0.04 - pw)
      + luz(W / 2, H * 0.45, Math.min(W, H) * 0.45, "#ffcf8a", 0.35)
      + (suelo < H ? `<rect y="${n1(suelo)}" width="${W}" height="${n1(H - suelo)}" fill="#8a7256"/>` : "");
  },
  // el monasterio: muro de piedra fría de noche, arcos al fondo y antorchas que calientan el muro
  "relato-monasterio": ({ suelo = ALTO * 0.8 }) => {
    const W = ANCHO, H = ALTO, r = azar(21), bw = 120, bh = 56;
    let ladrillos = "";
    for (let y = 0, f = 0; y < suelo; y += bh, f++) for (let x = (f % 2) * -bw / 2; x < W; x += bw) {
      const c = ["#2d2a44", "#332f4c", "#29263f", "#383352"][Math.floor(r() * 4)];
      ladrillos += `<rect x="${n1(x + 2)}" y="${n1(y + 2)}" width="${bw - 4}" height="${bh - 4}" rx="6" fill="${c}"/>`;
    }
    const arco = (cx, w, h) => `<path d="M ${n1(cx - w / 2)} ${n1(suelo)} V ${n1(suelo - h + w / 2)} A ${n1(w / 2)} ${n1(w / 2)} 0 0 1 ${n1(cx + w / 2)} ${n1(suelo - h + w / 2)} V ${n1(suelo)} Z" fill="#141226"/>`;
    const n = horizontal() ? 3 : 2;
    return `<rect width="${W}" height="${H}" fill="#1f1c33"/>${ladrillos}`
      + Array.from({ length: n }, (_, i) => arco((W * (i + 0.5)) / n, Math.min(W / n * 0.55, 420), Math.min(H * 0.55, 720))).join("")
      + [0.18, 0.82].map((fx) => luz(W * fx, suelo - H * 0.42, Math.min(W, H) * 0.22, "#ff9a3c", 0.45) + `<rect x="${n1(W * fx - 8)}" y="${n1(suelo - H * 0.4)}" width="16" height="70" rx="4" fill="#3b2a1c"/>` + `<ellipse cx="${n1(W * fx)}" cy="${n1(suelo - H * 0.42)}" rx="14" ry="26" fill="#ffd27a"/>`).join("")
      + `<defs>${lin("rMs", [[0, "#2a2238"], [1, "#100d18"]])}</defs><rect y="${n1(suelo)}" width="${W}" height="${n1(H - suelo)}" fill="url(#rMs)"/>`;
  },
  // la mesa de madera: tablones cálidos vistos desde arriba (para documentos, cartas, objetos)
  "relato-madera": () => {
    const W = ANCHO, H = ALTO, r = azar(31), tw = horizontal() ? H / 5 : W / 4;
    let tablas = "";
    if (horizontal()) for (let y = 0, i = 0; y < H; y += tw, i++) tablas += `<rect y="${n1(y)}" width="${W}" height="${n1(tw - 4)}" fill="${["#6b3d21", "#74431f", "#633820"][i % 3]}"/>`;
    else for (let x = 0, i = 0; x < W; x += tw, i++) tablas += `<rect x="${n1(x)}" width="${n1(tw - 4)}" height="${H}" fill="${["#6b3d21", "#74431f", "#633820"][i % 3]}"/>`;
    const vetasM = Array.from({ length: 70 }, () => { const x = r() * W, y = r() * H, l = 120 + r() * 380;
      return horizontal() ? `<path d="M ${n1(x)} ${n1(y)} q ${n1(l / 2)} ${n1(r() * 10 - 5)} ${n1(l)} 0" stroke="#3b1f0e" stroke-width="2" fill="none" opacity="0.3"/>` : `<path d="M ${n1(x)} ${n1(y)} q ${n1(r() * 10 - 5)} ${n1(l / 2)} 0 ${n1(l)}" stroke="#3b1f0e" stroke-width="2" fill="none" opacity="0.3"/>`; }).join("");
    return `<rect width="${W}" height="${H}" fill="#2c170b"/>${tablas}${vetasM}` + luz(W / 2, H * 0.4, Math.min(W, H) * 0.5, "#ffc27a", 0.35);
  },
  // lo sagrado: casi negro, con una gran luz dorada en el centro y rayos suaves
  "relato-sagrado": ({ t = 0, cx = 0.5, cy = 0.45 }) => {
    const W = ANCHO, H = ALTO, X = W * cx, Y = H * cy, R = Math.hypot(W, H);
    const rayos = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2 + t * 0.03, b = a + 0.07;
      return `<path d="M ${n1(X)} ${n1(Y)} L ${n1(X + Math.cos(a) * R)} ${n1(Y + Math.sin(a) * R)} L ${n1(X + Math.cos(b) * R)} ${n1(Y + Math.sin(b) * R)} Z" fill="#ffd27a" opacity="${i % 2 ? 0.05 : 0.09}"/>`; }).join("");
    return cielo("rS", [[0, "#1c120a"], [1, "#0c0704"]]) + rayos + luz(X, Y, Math.min(W, H) * 0.42, "#ffb64a", 0.55) + luz(X, Y, Math.min(W, H) * 0.16, "#fff1c4", 0.6);
  },
  // el conflicto: rojo oscuro, con una luz roja dura y sombras
  "relato-rojo": () => {
    const W = ANCHO, H = ALTO;
    return cielo("rR", [[0, "#3c0b12"], [0.6, "#220509"], [1, "#0f0204"]]) + luz(W / 2, H * 0.45, Math.min(W, H) * 0.5, "#c3202e", 0.4)
      + `<path d="M ${n1(W * 0.1)} 0 L ${n1(W * 0.35)} 0 L ${n1(W * 0.6)} ${H} L ${n1(W * 0.2)} ${H} Z" fill="#ff6a5a" opacity="0.06"/>`;
  },
  // el pergamino: una hoja antigua que llena el cuadro (para mapas y documentos a pantalla completa)
  "relato-pergamino": () => {
    const W = ANCHO, H = ALTO, r = azar(41);
    return cielo("rG", [[0, "#efdcb2"], [1, "#dcc092"]])
      + Array.from({ length: 16 }, () => luz(r() * W, r() * H, 60 + r() * 160, "#b8925a", 0.18)).join("")
      + `<defs>${rad("rGb", [[0.6, "#5a3a18", 0], [1, "#3a220c", 0.75]], 0.5, 0.5, 0.75)}</defs><rect width="${W}" height="${H}" fill="url(#rGb)"/>`;
  },
  // el campo: cielo claro, montañas azuladas y colinas verdes (para monasterios, pueblos, caminos)
  "relato-campo": ({ suelo = ALTO * 0.72 }) => {
    const W = ANCHO, H = ALTO, m = (y, c, amp, sem) => { const r = azar(sem); let d = `M -20 ${n1(y)}`; for (let x = 0; x <= W + 40; x += W / 6) d += ` L ${n1(x)} ${n1(y - r() * amp)}`; return `<path d="${d} L ${W + 20} ${H} L -20 ${H} Z" fill="${c}"/>`; };
    return cielo("rC", [[0, "#9fc4e8"], [0.6, "#d8e6ee"], [1, "#f4ead2"]])
      + m(suelo - H * 0.12, "#8a9bb4", H * 0.18, 3) + m(suelo - H * 0.05, "#7690a8", H * 0.1, 8)
      + `<path d="M -20 ${n1(suelo)} Q ${n1(W * 0.3)} ${n1(suelo - H * 0.06)} ${n1(W * 0.6)} ${n1(suelo)} T ${W + 20} ${n1(suelo - H * 0.02)} L ${W + 20} ${H} L -20 ${H} Z" fill="#6aa04a"/>`
      + `<defs>${lin("rCs", [[0, "#5d9440"], [1, "#3c6b2c"]])}</defs><rect y="${n1(suelo + H * 0.04)}" width="${W}" height="${H}" fill="url(#rCs)"/>`;
  },
  // el mar al atardecer: horizonte, sol bajo y su reflejo (para barcos y viajes)
  "relato-mar": ({ t = 0, suelo = ALTO * 0.62 }) => {
    const W = ANCHO, H = ALTO;
    const olas = Array.from({ length: 18 }, (_, i) => { const y = suelo + ((i + 1) / 19) * (H - suelo), w = 40 + i * 10;
      return Array.from({ length: 6 }, (_, k) => `<rect x="${n1(((k * 337 + i * 151 + t * 20) % (W + 200)) - 100)}" y="${n1(y)}" width="${w}" height="3" rx="1.5" fill="#ffd2a0" opacity="${0.15 + 0.15 * (i / 18)}"/>`).join(""); }).join("");
    return cielo("rMr", [[0, "#1a1d44"], [0.35, "#563a73"], [0.55, "#d4705c"], [0.62, "#f6b07a"]])
      + luz(W / 2, suelo, Math.min(W, H) * 0.2, "#ffe0a0", 0.75)
      + `<defs>${lin("rMa", [[0, "#2a3a6a"], [1, "#0e1530"]])}</defs><rect y="${n1(suelo)}" width="${W}" height="${n1(H - suelo)}" fill="url(#rMa)"/>`
      + `<rect x="${n1(W / 2 - 60)}" y="${n1(suelo)}" width="120" height="${n1(H - suelo)}" fill="#ffd9a0" opacity="0.2" style="filter:blur(18px)"/>` + olas;
  },
  // la puerta: un portón de tablones con bandas de hierro y remaches, dentro de un arco de piedra (fondo para un personaje delante)
  "relato-puerta": ({ suelo = ALTO * 0.88, abierta = 0 }) => {
    const W = ANCHO, H = ALTO, aw = Math.min(W * 0.92, H * 0.62), x0 = (W - aw) / 2, top = H * 0.06, r = aw / 2, id = "rPu";
    const arco = (x, w, y) => `M ${n1(x)} ${n1(suelo)} V ${n1(y + w / 2)} A ${n1(w / 2)} ${n1(w / 2)} 0 0 1 ${n1(x + w)} ${n1(y + w / 2)} V ${n1(suelo)} Z`;
    const piedras = Array.from({ length: 13 }, (_, i) => { const a1 = Math.PI + (i / 13) * Math.PI, a2 = Math.PI + ((i + 1) / 13) * Math.PI, R1 = r + 4, R2 = r + aw * 0.09, cx = W / 2, cy = top + r + aw * 0.09;
      return `<path d="M ${n1(cx + Math.cos(a1) * R1)} ${n1(cy + Math.sin(a1) * R1)} L ${n1(cx + Math.cos(a1) * R2)} ${n1(cy + Math.sin(a1) * R2)} L ${n1(cx + Math.cos(a2) * R2)} ${n1(cy + Math.sin(a2) * R2)} L ${n1(cx + Math.cos(a2) * R1)} ${n1(cy + Math.sin(a2) * R1)} Z" fill="#4e4660" stroke="#2c2638" stroke-width="4"/>`; }).join("");
    const dTop = top + aw * 0.09, tablas = Array.from({ length: 7 }, (_, i) => `<rect x="${n1(x0 + (i * aw) / 7)}" y="${n1(dTop)}" width="${n1(aw / 7)}" height="${n1(suelo - dTop)}" fill="${["#6a4324", "#5e3a1f", "#714829"][i % 3]}" stroke="#2e1a0c" stroke-width="3"/>`).join("");
    const bandas = [0.3, 0.58, 0.85].map((f) => { const y = dTop + (suelo - dTop) * f; return `<rect x="${n1(x0)}" y="${n1(y)}" width="${n1(aw)}" height="${n1(aw * 0.05)}" fill="#3a3a44"/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${n1(x0 + aw * (0.08 + i * 0.168))}" cy="${n1(y + aw * 0.025)}" r="${n1(aw * 0.013)}" fill="#8a8a96"/>`).join(""); }).join("");
    return `<rect width="${W}" height="${H}" fill="#2a2638"/>${vetas(0, 0, W, H, 30, "#16131f", 9, 0.3)}
      <defs><clipPath id="${id}c"><path d="${arco(x0, aw, dTop)}"/></clipPath></defs>${piedras}
      <g clip-path="url(#${id}c)"><rect x="${n1(x0)}" y="${n1(dTop)}" width="${n1(aw)}" height="${n1(suelo - dTop)}" fill="#fff4d6"/>${luz(W / 2, H * 0.5, aw * 0.6, "#ffffff", 0.8)}
        <g transform="translate(${n1(x0)} 0) scale(${n1(1 - 0.9 * lim(abierta))} 1) translate(${n1(-x0)} 0)">${tablas}<rect x="${n1(x0)}" y="${n1(dTop)}" width="${n1(aw)}" height="${n1(suelo)}" fill="url(#texRel)" opacity="0.25"/>${bandas}</g></g>
      ${abierta > 0 ? luz(W / 2, suelo, aw * 0.9 * lim(abierta), "#ffe6a8", 0.45) : ""}
      ${luz(W / 2, H * 0.55, aw * 0.45, "#ffb45a", 0.35)}
      <defs>${TEXTURA}${lin("rPus", [[0, "#2a2434"], [1, "#120f18"]])}</defs><rect y="${n1(suelo)}" width="${W}" height="${n1(H - suelo)}" fill="url(#rPus)"/>`;
  },
  // la casa: muro oscuro como de humo, una ventana con la luna y una iglesia en el monte, y la chimenea encendida
  "relato-casa": ({ t = 0, suelo = ALTO * 0.84, ventana = 0.78, chimenea = 0.1 }) => {
    const W = ANCHO, H = ALTO, r = azar(52), vw = Math.min(W, H) * 0.3, vh = vw * 1.35, vx = W * ventana - vw / 2, vy = H * 0.14;
    const humo = Array.from({ length: 26 }, () => luz(r() * W, r() * suelo, 60 + r() * 140, ["#5a3a24", "#3a2416", "#6e4a2c"][Math.floor(r() * 3)], 0.5)).join("");
    const cx = W * chimenea, fy = suelo, fl = (k) => 1 + 0.12 * Math.sin(t * 9 + k * 2) + 0.06 * Math.sin(t * 15 + k);
    const fuego = [[-50, 0.8], [-15, 1.15], [25, 0.95], [55, 0.7]].map(([dx, h], k) => `<path d="M ${n1(cx + dx - 26)} ${n1(fy)} Q ${n1(cx + dx - 20)} ${n1(fy - 120 * h * fl(k))} ${n1(cx + dx)} ${n1(fy - 170 * h * fl(k))} Q ${n1(cx + dx + 20)} ${n1(fy - 110 * h * fl(k))} ${n1(cx + dx + 26)} ${n1(fy)} Z" fill="${k % 2 ? "#ffcf4a" : "#ff8a1c"}"/>`).join("");
    return `<rect width="${W}" height="${H}" fill="#2a1a10"/>${humo}
      ${luz(cx, fy - 100, Math.min(W, H) * 0.35, "#ff8a2a", 0.5 + 0.08 * Math.sin(t * 7))}${fuego}
      <rect x="${n1(vx - 18)}" y="${n1(vy - 18)}" width="${n1(vw + 36)}" height="${n1(vh + 36)}" fill="#2a170b" stroke="#140a04" stroke-width="4"/>
      <defs>${lin("rCv", [[0, "#2a2a5a"], [1, "#6a5a9a"]])}<clipPath id="rCvc"><rect x="${n1(vx)}" y="${n1(vy)}" width="${n1(vw)}" height="${n1(vh)}"/></clipPath></defs>
      <g clip-path="url(#rCvc)"><rect x="${n1(vx)}" y="${n1(vy)}" width="${n1(vw)}" height="${n1(vh)}" fill="url(#rCv)"/>
        <circle cx="${n1(vx + vw * 0.28)}" cy="${n1(vy + vh * 0.2)}" r="${n1(vw * 0.12)}" fill="#e8e4d8"/>
        <path d="M ${n1(vx)} ${n1(vy + vh)} L ${n1(vx + vw * 0.55)} ${n1(vy + vh * 0.45)} L ${n1(vx + vw)} ${n1(vy + vh * 0.6)} L ${n1(vx + vw)} ${n1(vy + vh)} Z" fill="#4a3e6a"/>
        ${luz(vx + vw * 0.62, vy + vh * 0.38, vw * 0.22, "#fff4d0", 0.45)}<path d="M ${n1(vx + vw * 0.56)} ${n1(vy + vh * 0.46)} v ${n1(-vh * 0.12)} l ${n1(vw * 0.06)} ${n1(-vh * 0.05)} l ${n1(vw * 0.06)} ${n1(vh * 0.05)} v ${n1(vh * 0.12)} Z M ${n1(vx + vw * 0.62)} ${n1(vy + vh * 0.29)} v ${n1(-vh * 0.08)}" fill="#efe6cc" stroke="#efe6cc" stroke-width="3"/></g>
      <path d="M ${n1(vx + vw / 2)} ${n1(vy)} V ${n1(vy + vh)} M ${n1(vx)} ${n1(vy + vh / 2)} H ${n1(vx + vw)}" stroke="#2a170b" stroke-width="12"/>
      <defs>${lin("rCs2", [[0, "#3a2414"], [1, "#170c06"]])}</defs><rect y="${n1(suelo)}" width="${W}" height="${n1(H - suelo)}" fill="url(#rCs2)"/>`;
  },
  // el callejón de Teresa: un pasillo largo, estrecho y bajo, que se pierde en lo oscuro; suelo de lodo que brilla poco
  "relato-callejon": ({ t = 0, fondo = 0.5 }) => {
    const W = ANCHO, H = ALTO, fx = W * fondo, fy = H * 0.46, fw = Math.min(W, H) * 0.06, fh = fw * 1.1;
    const P = (a, b) => `${n1(a)} ${n1(b)}`;
    return `<rect width="${W}" height="${H}" fill="#07050a"/>
      <path d="M 0 0 L ${P(fx - fw, fy - fh)} L ${P(fx - fw, fy + fh)} L 0 ${H} Z" fill="#1c1418"/><path d="M ${W} 0 L ${P(fx + fw, fy - fh)} L ${P(fx + fw, fy + fh)} L ${W} ${H} Z" fill="#16101a"/>
      <path d="M 0 0 L ${W} 0 L ${P(fx + fw, fy - fh)} L ${P(fx - fw, fy - fh)} Z" fill="#0c080c"/><path d="M 0 ${H} L ${W} ${H} L ${P(fx + fw, fy + fh)} L ${P(fx - fw, fy + fh)} Z" fill="#241a14"/>
      ${Array.from({ length: 9 }, (_, i) => { const u = Math.pow(i / 9, 1.6); return `<path d="M ${P(fx - fw - (fx - fw) * (1 - u), fy - fh - (fy - fh) * (1 - u))} L ${P(fx - fw - (fx - fw) * (1 - u), fy + fh + (H - fy - fh) * (1 - u))}" stroke="#000" stroke-width="3" opacity="0.5"/><path d="M ${P(fx + fw + (W - fx - fw) * (1 - u), fy - fh - (fy - fh) * (1 - u))} L ${P(fx + fw + (W - fx - fw) * (1 - u), fy + fh + (H - fy - fh) * (1 - u))}" stroke="#000" stroke-width="3" opacity="0.5"/>`; }).join("")}
      ${luz(fx, fy, fw * 3, "#8a2a1a", 0.35 + 0.08 * Math.sin(t * 2))}
      <path d="M 0 ${H} L ${W} ${H} L ${P(fx + fw, fy + fh)} L ${P(fx - fw, fy + fh)} Z" fill="url(#texRel)" opacity="0.18"/><defs>${TEXTURA}</defs>
      <ellipse cx="${n1(W / 2)}" cy="${n1(H * 0.92)}" rx="${n1(W * 0.3)}" ry="${n1(H * 0.04)}" fill="#5a4a3a" opacity="0.25" style="filter:blur(10px)"/>`;
  },
  // el mar de fuego de Fátima: cielo negro rojizo y olas de fuego que se mueven, con chispas
  "relato-fuego": ({ t = 0, horizonte = 0.42 }) => {
    const W = ANCHO, H = ALTO, y0 = H * horizonte;
    const ola = (k, c, op) => { let d = `M -20 ${H}`; for (let x = -20; x <= W + 40; x += 40) d += ` L ${x} ${n1(y0 + k * (H - y0) * 0.22 + Math.sin(x * 0.012 + t * (1.2 + k * 0.4) + k) * 22 + Math.sin(x * 0.031 - t * 2.1) * 10)}`; return `<path d="${d} L ${W + 20} ${H} Z" fill="${c}" opacity="${op}"/>`; };
    const r = azar(66), chispas = Array.from({ length: 40 }, (_, i) => { const u = (t * 0.25 + r()) % 1, x = r() * W; return `<circle cx="${n1(x + Math.sin(t + i) * 20)}" cy="${n1(H - u * H * 0.9)}" r="${n1(1.5 + r() * 2.5)}" fill="#ffd27a" opacity="${n1(0.9 * (1 - u))}"/>`; }).join("");
    return cielo("rF", [[0, "#050102"], [0.6, "#2a0804"], [1, "#6a1a06"]]) + luz(W / 2, y0, W * 0.5, "#ff5a1a", 0.35)
      + ola(0, "#8a1a06", 1) + ola(1, "#c8360c", 0.95) + ola(2, "#ef6a16", 0.9) + ola(3, "#ffa02a", 0.85) + chispas;
  },
  // la carretera de montaña de noche, que acaba en un precipicio a la derecha (para el letrero del cierre)
  "relato-carretera": ({ suelo = ALTO * 0.7 }) => {
    const W = ANCHO, H = ALTO;
    return cielo("rCa", [[0, "#060a1e"], [1, "#1c2450"]]) + estrellas(Math.round(110 * area()), suelo * 0.8, 31)
      + `<circle cx="${n1(W * 0.18)}" cy="${n1(H * 0.18)}" r="${n1(Math.min(W, H) * 0.05)}" fill="#efeadc"/>` + luz(W * 0.18, H * 0.18, Math.min(W, H) * 0.12, "#c8d0ff", 0.3)
      + `<path d="M -20 ${n1(suelo - H * 0.18)} L ${n1(W * 0.2)} ${n1(suelo - H * 0.34)} L ${n1(W * 0.42)} ${n1(suelo - H * 0.16)} L ${n1(W * 0.62)} ${n1(suelo - H * 0.3)} L ${n1(W * 0.85)} ${n1(suelo - H * 0.12)} L ${W + 20} ${n1(suelo - H * 0.2)} L ${W + 20} ${H} L -20 ${H} Z" fill="#141a36"/>`
      + `<path d="M -20 ${n1(suelo)} L ${n1(W * 0.7)} ${n1(suelo)} L ${n1(W * 0.74)} ${H} L -20 ${H} Z" fill="#1d1a24"/>`
      + `<path d="M -20 ${n1(suelo + H * 0.12)} Q ${n1(W * 0.35)} ${n1(suelo + H * 0.06)} ${n1(W * 0.68)} ${n1(suelo + H * 0.03)}" stroke="#3a3644" stroke-width="${n1(H * 0.09)}" fill="none"/>`
      + `<path d="M -20 ${n1(suelo + H * 0.12)} Q ${n1(W * 0.35)} ${n1(suelo + H * 0.06)} ${n1(W * 0.68)} ${n1(suelo + H * 0.03)}" stroke="#d9cf9a" stroke-width="4" stroke-dasharray="30 26" fill="none" opacity="0.7"/>`
      + `<path d="M ${n1(W * 0.7)} ${n1(suelo)} L ${n1(W * 0.74)} ${H} L ${W + 20} ${H} L ${W + 20} ${n1(suelo + H * 0.02)} Z" fill="#05060e"/>`;
  },
  // la tormenta en el mar de noche: nubes, lluvia, relámpagos y olas grandes. calma 0-1 (se anima: el mar se aquieta,
  // se va la lluvia y sale la luna), rayos 0-1 (cuántos relámpagos), suelo (la línea del mar)
  "relato-tormenta": ({ t = 0, suelo = ALTO * 0.58, calma = 0, rayos = 1 }) => {
    const W = ANCHO, H = ALTO, k = 1 - lim(calma), r = azar(41);
    // relámpago: destellos breves cada pocos segundos (siempre los mismos para el mismo t)
    const ciclo = (t * 0.45) % 1, flash = k * lim(rayos) * (ciclo < 0.05 ? 1 - ciclo / 0.05 : ciclo > 0.12 && ciclo < 0.15 ? 0.6 : 0);
    const nubes = Array.from({ length: 16 }, () => luz(r() * W, r() * suelo * 0.75, 120 + r() * 200, ["#1a1d30", "#2a2e48", "#11131f"][Math.floor(r() * 3)], 0.85 * k + 0.15)).join("");
    const rayo = flash > 0.3 ? (() => { const x0 = W * (0.25 + ((Math.floor(t * 0.45) * 0.37) % 0.5)); let d = `M ${n1(x0)} 0`, x = x0, y = 0; const rr = azar(Math.floor(t * 0.45) + 3);
      while (y < suelo * 0.9) { x += (rr() - 0.5) * 90; y += 40 + rr() * 50; d += ` L ${n1(x)} ${n1(y)}`; }
      return `<path d="${d}" stroke="#f4f2ff" stroke-width="5" fill="none" opacity="${n1(flash)}"/><path d="${d}" stroke="#b8c4ff" stroke-width="16" fill="none" opacity="${n1(flash * 0.35)}" style="filter:blur(6px)"/>`; })() : "";
    const amp = 18 + 70 * k, alto = (x, j) => suelo + j * (H - suelo) * 0.2 + Math.sin(x * 0.006 + t * (0.9 + j * 0.25) + j * 1.7) * amp * (0.6 + j * 0.25) + Math.sin(x * 0.021 - t * 1.6 + j) * amp * 0.22;
    const ola = (j, c) => { let d = `M -20 ${H}`; for (let x = -20; x <= W + 40; x += 30) d += ` L ${x} ${n1(alto(x, j))}`; return `<path d="${d} L ${W + 20} ${H} Z" fill="${c}"/>`; };
    const espuma = (j) => Array.from({ length: 10 }, (_, i) => { const x = ((i * 211 + t * 60 * (1 + j * 0.3)) % (W + 200)) - 100;
      return `<ellipse cx="${n1(x)}" cy="${n1(alto(x, j) + 4)}" rx="${n1(30 + i * 3)}" ry="5" fill="#dfe8f2" opacity="${n1(0.5 * k)}"/>`; }).join("");
    const lluvia = Array.from({ length: Math.round(140 * k) }, () => { const x = (r() * W + t * 260) % W, y = (r() * H + t * 1400 * (0.8 + r() * 0.4)) % H;
      return `<path d="M ${n1(x)} ${n1(y)} l -18 46" stroke="#c8d4ee" stroke-width="2" opacity="${n1(0.35 + r() * 0.25)}"/>`; }).join("");
    const luna = 1 - k;
    return cielo("rTm", [[0, tono("#0a0c1a", 1 + 0.25 * luna)], [0.6, tono("#1c2038", 1 + 0.3 * luna)], [1, "#2a3050"]])
      + (luna > 0 ? estrellas(Math.round(90 * area() * luna), suelo * 0.8, 23) + `<circle cx="${n1(W * 0.78)}" cy="${n1(H * 0.16)}" r="${n1(Math.min(W, H) * 0.05)}" fill="#efeadc" opacity="${n1(luna)}"/>` + luz(W * 0.78, H * 0.16, Math.min(W, H) * 0.14, "#c8d0ff", 0.35 * luna) : "")
      + nubes + `<rect width="${W}" height="${H}" fill="#cfd8ff" opacity="${n1(flash * 0.35)}"/>` + rayo
      + ola(0, "#1a2a48") + espuma(0) + ola(1, "#142240") + espuma(1) + ola(2, "#0e1a34") + ola(3, "#0a1428") + lluvia;
  },
  // la cueva de Elías: roca oscura alrededor de una boca por la que se ve el monte y el cielo. luz 0-1 (una luz suave
  // y cálida entra por la boca: el «silbo apacible»), cielo noche|alba
  "relato-cueva": ({ t = 0, luz: L = 0, cielo: c = "noche" }) => {
    const W = ANCHO, H = ALTO, r = azar(17), bx = W / 2, bw = Math.min(W * 0.46, H * 0.8), bh = H * 0.62, by = H * 0.14;
    let d = ""; const n = 22; for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, rr = 1 + (r() - 0.5) * 0.12; d += `${i ? "L" : "M"} ${n1(bx + Math.cos(a) * bw / 2 * rr)} ${n1(by + bh * 0.55 + Math.sin(a) * bh * 0.55 * rr)} `; }
    d += `L ${n1(bx + bw / 2 + 30)} ${n1(H * 0.86)} L ${n1(bx - bw / 2 - 30)} ${n1(H * 0.86)} Z`;
    const noche = c !== "alba", sky = noche ? [[0, "#0b1030"], [1, "#2e3366"]] : [[0, "#2a3266"], [0.6, "#c0708a"], [1, "#f4c49a"]];
    const rocas = Array.from({ length: 30 }, () => luz(r() * W, r() * H, 80 + r() * 160, ["#2a2420", "#1a1512", "#3a3028"][Math.floor(r() * 3)], 0.7)).join("");
    return `<defs>${lin("rCuC", sky)}<clipPath id="rCuB"><path d="${d}"/></clipPath>${TEXTURA}</defs><rect width="${W}" height="${H}" fill="#18130f"/>${rocas}
      <g clip-path="url(#rCuB)"><rect width="${W}" height="${H}" fill="url(#rCuC)"/>${noche ? estrellas(80, H * 0.6, 12, t, true) : ""}
        <path d="M ${n1(bx - bw)} ${n1(H * 0.7)} L ${n1(bx - bw * 0.2)} ${n1(H * 0.42)} L ${n1(bx + bw * 0.1)} ${n1(H * 0.55)} L ${n1(bx + bw * 0.35)} ${n1(H * 0.38)} L ${n1(bx + bw)} ${n1(H * 0.7)} L ${n1(bx + bw)} ${H} L ${n1(bx - bw)} ${H} Z" fill="${noche ? "#1e2040" : "#6a4a5a"}"/>
        ${L > 0 ? luz(bx, H * 0.62, bw * 0.45 * lim(L), "#ffd890", 0.4 * lim(L)) : ""}</g>
      <path d="${d}" fill="none" stroke="#0c0907" stroke-width="18" opacity="0.8"/><rect width="${W}" height="${H}" fill="url(#texRel)" opacity="0.08"/>
      <defs>${lin("rCuS", [[0, "#2a221c"], [1, "#0e0b08"]])}</defs><rect y="${n1(H * 0.84)}" width="${W}" height="${n1(H * 0.16)}" fill="url(#rCuS)"/>
      ${L > 0 ? `<path d="M ${n1(bx - bw * 0.3)} ${n1(H * 0.84)} L ${n1(bx + bw * 0.3)} ${n1(H * 0.84)} L ${n1(bx + bw * 0.6)} ${H} L ${n1(bx - bw * 0.6)} ${H} Z" fill="#ffe0a0" opacity="${n1(0.12 * lim(L))}" style="filter:blur(20px)"/>` : ""}`;
  },
  // el Calvario a mediodía oscurecido: cielo pardo y apagado, el monte con sus cruces (cruces 1|3) y la muralla lejos
  "relato-calvario": ({ t = 0, cruces = 3 }) => {
    const W = ANCHO, H = ALTO, s = Math.min(W, H) / 1080;
    const cr = (x, y, k) => `<path d="M ${n1(x - 9 * k)} ${n1(y)} v ${n1(-230 * k)} h ${n1(18 * k)} v ${n1(230 * k)} Z M ${n1(x - 70 * k)} ${n1(y - 180 * k)} h ${n1(140 * k)} v ${n1(16 * k)} h ${n1(-140 * k)} Z" fill="#120a08"/>`;
    const lista = cruces === 1 ? [[0.5, 1.15]] : [[0.36, 0.85], [0.5, 1.15], [0.64, 0.85]];
    return cielo("rCv2", [[0, "#120a0c"], [0.55, "#3a1c14"], [1, "#6a3a1e"]]) + luz(W * 0.5, H * 0.32, Math.min(W, H) * 0.25, "#a0502a", 0.35 + 0.04 * Math.sin(t))
      + `<path d="M -20 ${n1(H * 0.74)} h ${n1(W * 0.25)} v ${n1(-H * 0.05)} h 40 v ${n1(H * 0.05)} h ${n1(W * 0.2)} v ${n1(-H * 0.04)} h 30 v ${n1(H * 0.04)} L ${W + 20} ${n1(H * 0.74)} V ${H} H -20 Z" fill="#2a160e"/>`
      + `<path d="M -20 ${H} L -20 ${n1(H * 0.86)} Q ${n1(W * 0.3)} ${n1(H * 0.8)} ${n1(W * 0.5)} ${n1(H * 0.62)} Q ${n1(W * 0.7)} ${n1(H * 0.8)} ${W + 20} ${n1(H * 0.86)} L ${W + 20} ${H} Z" fill="#1a0e0a"/>`
      + lista.map(([fx, k]) => cr(W * fx, H * (fx === 0.5 ? 0.64 : 0.7), k * s)).join("");
  },
  // la habitación de terapia intensiva de noche: pared fría en penumbra, ventana con la ciudad dormida (ventana 0-1:
  // dónde; cupula: la silueta de una cúpula al fondo) y una lámpara cálida en la pared (lampara 0-1: dónde)
  "relato-hospital": ({ t = 0, suelo = ALTO * 0.82, ventana = 0.74, lampara = 0.16, cupula = true }) => {
    const W = ANCHO, H = ALTO, r = azar(61), vw = Math.min(W, H) * 0.42, vh = vw * 0.95, vx = W * ventana - vw / 2, vy = H * 0.12;
    const edif = Array.from({ length: 9 }, (_, i) => { const bw = vw / 7, bx = vx + i * bw * 0.9 - bw * 0.3, bh = vh * (0.16 + r() * 0.2), by = vy + vh - bh;
      const vent = Array.from({ length: 4 }, (_, k) => r() < 0.45 ? `<rect x="${n1(bx + bw * 0.2 + (k % 2) * bw * 0.36)}" y="${n1(by + bh * 0.2 + Math.floor(k / 2) * bh * 0.3)}" width="${n1(bw * 0.18)}" height="${n1(bh * 0.14)}" fill="#ffd88a" opacity="0.8"/>` : "").join("");
      return `<rect x="${n1(bx)}" y="${n1(by)}" width="${n1(bw * 0.85)}" height="${n1(bh)}" fill="#1a1c34"/>${vent}`; }).join("");
    const cup = cupula ? `<path d="M ${n1(vx + vw * 0.36)} ${n1(vy + vh * 0.7)} Q ${n1(vx + vw * 0.36)} ${n1(vy + vh * 0.38)} ${n1(vx + vw * 0.5)} ${n1(vy + vh * 0.36)} Q ${n1(vx + vw * 0.64)} ${n1(vy + vh * 0.38)} ${n1(vx + vw * 0.64)} ${n1(vy + vh * 0.7)} Z" fill="#232540"/><rect x="${n1(vx + vw * 0.485)}" y="${n1(vy + vh * 0.29)}" width="${n1(vw * 0.03)}" height="${n1(vh * 0.07)}" fill="#232540"/>` : "";
    const lx = W * lampara, ly = H * 0.3, est = Array.from({ length: 30 }, () => `<circle cx="${n1(vx + r() * vw)}" cy="${n1(vy + r() * vh * 0.5)}" r="${n1(0.8 + r() * 1.6)}" fill="#fff" opacity="${n1(0.3 + 0.4 * Math.abs(Math.sin(t * 1.3 + r() * 6)))}"/>`).join("");
    return `<defs>${lin("rHp", [[0, "#1a2e36"], [1, "#0d181e"]])}${lin("rHv", [[0, "#0e1230"], [1, "#30305e"]])}<clipPath id="rHvc"><rect x="${n1(vx)}" y="${n1(vy)}" width="${n1(vw)}" height="${n1(vh)}"/></clipPath></defs>
      <rect width="${W}" height="${H}" fill="url(#rHp)"/>${vetas(0, 0, W, suelo, 30, "#000", 62, 0.12)}
      ${Array.from({ length: 7 }, (_, i) => `<rect x="${n1((i + 0.5) * W / 7)}" y="0" width="3" height="${n1(suelo)}" fill="#000" opacity="0.18"/>`).join("")}
      <rect y="${n1(suelo - H * 0.12)}" width="${W}" height="${n1(H * 0.012)}" fill="#2c4650" opacity="0.8"/>
      <rect x="${n1(vx - 16)}" y="${n1(vy - 16)}" width="${n1(vw + 32)}" height="${n1(vh + 32)}" rx="6" fill="#c8d2d4" opacity="0.18"/>
      <g clip-path="url(#rHvc)"><rect x="${n1(vx)}" y="${n1(vy)}" width="${n1(vw)}" height="${n1(vh)}" fill="url(#rHv)"/>${est}
        <circle cx="${n1(vx + vw * 0.8)}" cy="${n1(vy + vh * 0.2)}" r="${n1(vw * 0.06)}" fill="#efeadc"/>${luz(vx + vw * 0.8, vy + vh * 0.2, vw * 0.14, "#c8d0ff", 0.35)}${cup}${edif}</g>
      <path d="M ${n1(vx + vw / 2)} ${n1(vy)} V ${n1(vy + vh)} M ${n1(vx)} ${n1(vy + vh * 0.55)} H ${n1(vx + vw)}" stroke="#5a6a70" stroke-width="10"/>
      ${luz(lx, ly, Math.min(W, H) * 0.4, "#ffb860", 0.42 + 0.02 * Math.sin(t * 1.3))}<path d="M ${n1(lx - 50)} ${n1(ly - 10)} h 100 l -20 -50 h -60 Z" fill="#e8d2a8"/><rect x="${n1(lx - 6)}" y="${n1(ly - 10)}" width="12" height="40" fill="#3a3a3a"/>
      ${luz(vx + vw / 2, suelo, vw * 0.6, "#6a8cff", 0.12)}
      <defs>${lin("rHs", [[0, "#2a3a40"], [1, "#0c1418"]])}</defs><rect y="${n1(suelo)}" width="${W}" height="${n1(H - suelo)}" fill="url(#rHs)"/>
      ${Array.from({ length: 10 }, (_, i) => `<path d="M ${n1(W / 2 + (i - 4.5) * W * 0.05)} ${n1(suelo)} L ${n1(W / 2 + (i - 4.5) * W * 0.16)} ${H}" stroke="#000" stroke-width="2" opacity="0.2"/>`).join("")}`;
  },
  // el pasillo del hospital: largo, en perspectiva, luces del techo que se pierden y una puerta doble al fondo con luz cálida
  "relato-pasillo": ({ fondo = 0.5, puerta = 1 }) => {
    const W = ANCHO, H = ALTO, fx = W * fondo, fy = H * 0.48, fw = Math.min(W, H) * 0.16, fh = fw * 1.05, P = (a, b) => `${n1(a)} ${n1(b)}`;
    const lamp = Array.from({ length: 7 }, (_, i) => { const u = Math.pow((i + 1) / 8, 1.7), y = (fy - fh) * (1 - u), w = (W * 0.18) * (1 - u) + fw * 0.4 * u;
      return `<rect x="${n1(fx - w / 2)}" y="${n1(y + 6)}" width="${n1(w)}" height="${n1(Math.max(4, 26 * (1 - u)))}" rx="4" fill="#eef6f2" opacity="0.9"/>${luz(fx, y + 20, w * 0.6, "#d8f0ea", 0.25)}`; }).join("");
    const pd = puerta ? `<rect x="${n1(fx - fw * 0.8)}" y="${n1(fy - fh * 0.8)}" width="${n1(fw * 1.6)}" height="${n1(fh * 1.8)}" fill="#3a5a5e"/><rect x="${n1(fx - fw * 0.78)}" y="${n1(fy - fh * 0.78)}" width="${n1(fw * 0.76)}" height="${n1(fh * 1.78)}" fill="#c8d8d4"/><rect x="${n1(fx + fw * 0.02)}" y="${n1(fy - fh * 0.78)}" width="${n1(fw * 0.76)}" height="${n1(fh * 1.78)}" fill="#c0d0cc"/>
      <circle cx="${n1(fx - fw * 0.4)}" cy="${n1(fy - fh * 0.35)}" r="${n1(fw * 0.16)}" fill="#ffd890"/><circle cx="${n1(fx + fw * 0.4)}" cy="${n1(fy - fh * 0.35)}" r="${n1(fw * 0.16)}" fill="#ffd890"/>${luz(fx, fy - fh * 0.35, fw * 0.9, "#ffcf7a", 0.5)}` : "";
    return `<rect width="${W}" height="${H}" fill="#0e1a1c"/>
      <path d="M 0 0 L ${P(fx - fw, fy - fh)} L ${P(fx - fw, fy + fh)} L 0 ${H} Z" fill="#26403e"/><path d="M ${W} 0 L ${P(fx + fw, fy - fh)} L ${P(fx + fw, fy + fh)} L ${W} ${H} Z" fill="#203836"/>
      <path d="M 0 0 L ${W} 0 L ${P(fx + fw, fy - fh)} L ${P(fx - fw, fy - fh)} Z" fill="#b8c8c4"/><path d="M 0 ${H} L ${W} ${H} L ${P(fx + fw, fy + fh)} L ${P(fx - fw, fy + fh)} Z" fill="#5a6e68"/>
      <path d="M 0 ${n1(H * 0.62)} L ${P(fx - fw, fy + fh * 0.3)} M ${W} ${n1(H * 0.62)} L ${P(fx + fw, fy + fh * 0.3)}" stroke="#6aa0a0" stroke-width="10" opacity="0.6"/>
      ${[0.2, 0.45].map((u) => `<path d="M ${P((fx - fw) * u, (fy - fh) * u)} L ${P((fx - fw) * u, H - (H - fy - fh) * u)}" stroke="#0a1414" stroke-width="${n1(40 * (1 - u))}" opacity="0.5"/><path d="M ${P(W - (W - fx - fw) * u, (fy - fh) * u)} L ${P(W - (W - fx - fw) * u, H - (H - fy - fh) * u)}" stroke="#0a1414" stroke-width="${n1(40 * (1 - u))}" opacity="0.5"/>`).join("")}
      ${lamp}<rect x="${n1(fx - fw)}" y="${n1(fy - fh)}" width="${n1(fw * 2)}" height="${n1(fh * 2)}" fill="#1a2a2a"/>${pd}
      <path d="M 0 ${H} L ${W} ${H} L ${P(fx + fw, fy + fh)} L ${P(fx - fw, fy + fh)} Z" fill="#fff" opacity="0.06"/>${luz(fx, fy + fh * 1.4, fw * 2, "#ffcf7a", 0.12)}
      <defs>${rad("rPsv", [[0.5, "#000", 0], [1, "#000", 0.55]], 0.5, 0.5, 0.7)}</defs><rect width="${W}" height="${H}" fill="url(#rPsv)"/>`;
  },
  // la ciudad italiana: tejados de teja, una gran cúpula con su linterna, un campanario y la calle de piedra con faroles.
  // hora noche|tarde
  "relato-ciudad": ({ t = 0, suelo = ALTO * 0.74, hora = "noche" }) => {
    const W = ANCHO, H = ALTO, r = azar(73), noche = hora !== "tarde", s = Math.min(W, H) / 1080;
    const sky = noche ? [[0, "#070a22"], [0.55, "#1a1c44"], [1, "#3a2a50"]] : [[0, "#2a2a5e"], [0.4, "#7a4a74"], [0.75, "#e27a58"], [1, "#f6c08a"]];
    const tejados = (y0, c, semilla, amp) => { const rr = azar(semilla); let d = `M -20 ${H}`, x = -20;
      while (x < W + 40) { const w = 70 + rr() * 140, h = y0 - rr() * amp; d += ` L ${n1(x)} ${n1(h)} L ${n1(x + w * 0.5)} ${n1(h - 30 - rr() * 20)} L ${n1(x + w)} ${n1(h)}`; x += w; }
      return `<path d="${d} L ${W + 20} ${H} Z" fill="${c}"/>`; };
    const ventanas = (y0, y1) => Array.from({ length: 70 }, () => { const x = r() * W, y = y0 + r() * (y1 - y0); return r() < 0.5 ? `<rect x="${n1(x)}" y="${n1(y)}" width="10" height="14" fill="#ffcf7a" opacity="${noche ? 0.85 : 0.35}"/>` : ""; }).join("");
    const cx = W * 0.56, cb = suelo - H * 0.22, cr = 190 * s, claro = noche ? "#d8c8b0" : "#f6ecda";
    const cupula = `<rect x="${n1(cx - cr * 1.05)}" y="${n1(cb - 10)}" width="${n1(cr * 2.1)}" height="${n1(H * 0.2)}" fill="${noche ? "#3a2c2a" : "#a86a4a"}"/>
      <rect x="${n1(cx - cr * 0.95)}" y="${n1(cb - cr * 0.32)}" width="${n1(cr * 1.9)}" height="${n1(cr * 0.34)}" fill="${noche ? "#4a3a36" : "#c8a888"}"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${n1(cx - cr * 0.8 + i * cr * 0.2)}" cy="${n1(cb - cr * 0.15)}" r="${n1(cr * 0.04)}" fill="${noche ? "#ffcf7a" : "#3a2418"}" opacity="0.7"/>`).join("")}
      <path d="M ${n1(cx - cr)} ${n1(cb - cr * 0.3)} Q ${n1(cx - cr)} ${n1(cb - cr * 1.6)} ${n1(cx)} ${n1(cb - cr * 1.7)} Q ${n1(cx + cr)} ${n1(cb - cr * 1.6)} ${n1(cx + cr)} ${n1(cb - cr * 0.3)} Z" fill="${noche ? "#6a2e22" : "#c45a36"}"/>
      ${[-0.6, -0.2, 0.2, 0.6].map((k) => `<path d="M ${n1(cx + k * cr)} ${n1(cb - cr * 0.3)} Q ${n1(cx + k * cr * 0.7)} ${n1(cb - cr * 1.3)} ${n1(cx)} ${n1(cb - cr * 1.68)}" stroke="${claro}" stroke-width="${n1(7 * s)}" fill="none" opacity="0.8"/>`).join("")}
      <rect x="${n1(cx - cr * 0.12)}" y="${n1(cb - cr * 2.05)}" width="${n1(cr * 0.24)}" height="${n1(cr * 0.38)}" fill="${claro}"/><path d="M ${n1(cx - cr * 0.14)} ${n1(cb - cr * 2.05)} L ${n1(cx)} ${n1(cb - cr * 2.3)} L ${n1(cx + cr * 0.14)} ${n1(cb - cr * 2.05)} Z" fill="${claro}"/>
      ${noche ? luz(cx, cb - cr * 0.8, cr * 1.5, "#ffb860", 0.25) : ""}`;
    const tx = W * 0.32, torre = `<rect x="${n1(tx - 34 * s)}" y="${n1(suelo - H * 0.62)}" width="${n1(68 * s)}" height="${n1(H * 0.5)}" fill="${noche ? "#4a3e3a" : "#d8c4a4"}"/><rect x="${n1(tx - 40 * s)}" y="${n1(suelo - H * 0.64)}" width="${n1(80 * s)}" height="${n1(16 * s)}" fill="${noche ? "#5a4a44" : "#efe0c4"}"/>
      ${[0.56, 0.48, 0.4].map((k) => `<rect x="${n1(tx - 12 * s)}" y="${n1(suelo - H * k)}" width="${n1(24 * s)}" height="${n1(40 * s)}" rx="${n1(12 * s)}" fill="${noche ? "#ffcf7a" : "#3a2a20"}" opacity="0.7"/>`).join("")}`;
    const faroles = [0.12, 0.38, 0.66, 0.9].map((fx) => `<rect x="${n1(W * fx - 4)}" y="${n1(suelo - 10)}" width="8" height="${n1(H * 0.2)}" fill="#1a1410"/><rect x="${n1(W * fx - 14)}" y="${n1(suelo - 34)}" width="28" height="30" rx="4" fill="#ffd890"/>${luz(W * fx, suelo - 20, 120 * s, "#ffb860", noche ? 0.6 : 0.3)}`).join("");
    return cielo("rCd", sky) + (noche ? estrellas(Math.round(120 * area()), suelo * 0.6, 74, t, true) + `<circle cx="${n1(W * 0.82)}" cy="${n1(H * 0.16)}" r="${n1(42 * s)}" fill="#efeadc"/>` + luz(W * 0.82, H * 0.16, 120 * s, "#c8d0ff", 0.3) : luz(W * 0.25, suelo - H * 0.1, W * 0.3, "#ffd9a0", 0.5))
      + tejados(suelo - H * 0.18, noche ? "#1e1a30" : "#8a5a5a", 81, H * 0.06) + torre + cupula + tejados(suelo - H * 0.06, noche ? "#2a2030" : "#a05a40", 82, H * 0.08) + ventanas(suelo - H * 0.12, suelo)
      + `<defs>${lin("rCds", [[0, noche ? "#3a2e28" : "#8a6a54"], [1, noche ? "#120c08" : "#4a3428"]])}</defs><rect y="${n1(suelo)}" width="${W}" height="${n1(H - suelo)}" fill="url(#rCds)"/>`
      + Array.from({ length: 40 }, () => `<rect x="${n1(r() * W)}" y="${n1(suelo + 10 + r() * (H - suelo))}" width="${n1(40 + r() * 50)}" height="10" rx="5" fill="#000" opacity="0.14"/>`).join("") + faroles;
  },
  // el desierto con el sol bajo (Elías huyendo): dunas en capas
  "relato-desierto": ({ suelo = ALTO * 0.66 }) => {
    const W = ANCHO, H = ALTO, duna = (y, c, a, f) => `<path d="M -20 ${n1(y)} Q ${n1(W * 0.25)} ${n1(y - a)} ${n1(W * 0.5)} ${n1(y - a * f)} T ${W + 20} ${n1(y - a * 0.4)} L ${W + 20} ${H} L -20 ${H} Z" fill="${c}"/>`;
    return cielo("rDs", [[0, "#3a4a7a"], [0.5, "#d08a5a"], [1, "#f6d29a"]]) + luz(W * 0.7, suelo - H * 0.12, Math.min(W, H) * 0.12, "#fff0c0", 0.9)
      + `<circle cx="${n1(W * 0.7)}" cy="${n1(suelo - H * 0.12)}" r="${n1(Math.min(W, H) * 0.06)}" fill="#fff4d6"/>`
      + duna(suelo - H * 0.04, "#c88a52", H * 0.08, 0.3) + duna(suelo + H * 0.04, "#b0703e", H * 0.06, 0.7) + duna(suelo + H * 0.14, "#8a5430", H * 0.05, 0.2);
  },
};
export const VIVOS_RELATO = new Set(["relato-hospital", "relato-ciudad", "relato-sagrado", "relato-mar", "relato-casa", "relato-callejon", "relato-fuego", "relato-tormenta", "relato-cueva", "relato-calvario"]);

// ================================================================== PIEZAS
// Cada una en coordenadas locales, centrada en (0, 0), unos 400 px de alto a escala 1 (salvo las grandes, que lo
// dicen). Sin contornos: el volumen sale de degradados y de luces.

// la burbuja de pergamino (una sola): HTML, para que el texto se mida solo
function burbuja(texto, { tam = 46, halo = "#ffc76a", cola = "izq", fuerza = 1 } = {}) {
  const colaHTML = cola === "ninguna" ? "" : `<div style="position:absolute;${cola === "der" ? "right" : "left"}:${tam * 0.8}px;bottom:${-tam * 0.32}px;width:0;height:0;border-left:${tam * 0.2}px solid transparent;border-right:${tam * 0.2}px solid transparent;border-top:${tam * 0.36}px solid #e3cfa6"></div>`;
  return `<div style="position:relative;display:inline-block;padding:${tam * 0.3}px ${tam * 0.55}px;border-radius:${tam * 0.42}px;white-space:nowrap;
    background:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.55),transparent 55%),radial-gradient(circle at 80% 70%,rgba(160,110,60,.18),transparent 40%),linear-gradient(180deg,#f8eed8,#e3cfa6);
    color:#3a2414;font:700 ${tam}px/1.15 Poppins;box-shadow:0 0 ${tam * 0.7 * fuerza}px ${tam * 0.12 * fuerza}px ${alfa(halo, 0.65)},0 0 ${tam * 0.18}px ${alfa(halo, 0.9)},inset 0 ${-tam * 0.08}px 0 rgba(120,80,40,.22),0 ${tam * 0.15}px ${tam * 0.3}px rgba(0,0,0,.35)">${esc(texto)}${colaHTML}</div>`;
}
const centrado = (w, h, interior) => html(-w / 2, -h / 2, w, h, `<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%">${interior}</div>`);

const VOCES = ["¡Hola!", "Hello", "Bonjour", "Ciao", "Olá", "Hallo", "Привет", "こんにちは", "你好", "Merhaba", "Γειά σου", "Shalom", "Salve", "Hej", "Dzień dobry", "Namaste", "Jambo", "Kia ora", "Saluton", "Ahoj"];

// la figura: un personaje simple (cuerpo de una forma, cara mínima) con su vestuario
const VESTUARIOS = {
  monje: { tunica: ["#a06a3c", "#5e3a1e"], manga: "#8a5a32", capucha: "#8f5d34", cinto: "#efe6d0", cordon: true },
  papa: { tunica: ["#fbf8f1", "#cfc7b8"], manga: "#efeae0", capa: "#c42a2a", gorro: "#ffffff", cruz: true },
  reina: { tunica: ["#8a5ac4", "#43226e"], manga: "#7a4bb0", pelo: "#5a3420", largo: true, corona: true },
  rey: { tunica: ["#c43038", "#6a1016"], manga: "#a8252d", armino: true, corona: true, barba: "castaña", pelo: "#6a4428" },
  campesino: { tunica: ["#7f9fcc", "#4a6a98"], manga: "#7393c2", cinto: "#4a2c18", pelo: "#3a2416", barba: "oscura" },
  mujer: { tunica: ["#ee9ab4", "#b0587a"], manga: "#e48aa8", pelo: "#9a4a26", largo: true, cinto: "#6a2c40" },
  soldado: { tunica: ["#c23a32", "#6e1a16"], manga: "#a82e28", casco: true, cinto: "#4a2c18" },
  nino: { tunica: ["#b08456", "#6b4a2c"], manga: "#9c7248", pelo: "#4a2c16", nino: true },
  silueta: { silueta: true },
  monja: { tunica: ["#8a5c36", "#43291a"], manga: "#76502f", velo: "#1e1716", toca: true, cinto: "#2a1a10" },
  religiosa: { tunica: ["#4a4a56", "#16161c"], manga: "#3a3a44", velo: "#141418", toca: true, cinto: "#101014" },
  nina: { tunica: ["#d0704e", "#7a3a26"], manga: "#bf6446", velo: "#e2d4b4", veloBorde: "#8a6a3e", nino: true },
  angel: { tunica: ["#ffffff", "#d9e2ee"], manga: "#f2f5fa", pelo: "#e7c35c", alas: true, aureola: true, brilla: true },
  virgen: { tunica: ["#ffffff", "#dfe8f3"], manga: "#f6f9fc", velo: "#f3f7fc", veloBorde: "#e8c25a", brilla: true },
  sari: { tunica: ["#fbfbf6", "#d6dbe4"], manga: "#f4f5f1", velo: "#f7f8f4", veloBorde: "#2f5fb8", cinto: "#2f5fb8" },
  profeta: { tunica: ["#a8844e", "#5e4222"], manga: "#97753f", pelo: "#8a8a8a", barba: "gris", cinto: "#3a2414" },
  escritor: { tunica: ["#7a6650", "#3e3022"], manga: "#6a5844", pelo: "#9a9a94", cinto: "#2a2018" },
  pescador: { tunica: ["#6f8fb8", "#3a5478"], manga: "#6383ac", pelo: "#3a2416", barba: "oscura", cinto: "#4a2c18" },
  medico: { tunica: ["#f6f8fa", "#c4ccd4"], manga: "#eef2f5", pelo: "#3a2a20", esteto: true, bata: true },
  enfermera: { tunica: ["#7cc2c8", "#3a8a92"], manga: "#6ab4ba", pelo: "#4a2a16" },
  joven: { tunica: ["#d84a46", "#8a2422"], manga: "#c83e3a", pelo: "#3a2416", cinto: "#2e4a7a" },
  jesus: { tunica: ["#fbf8f1", "#d6cebf"], manga: "#f1ece2", pelo: "#6a4428", largo: true, barba: "castaña", brilla: true, rayos: true },
};
const PIEL = ["#f6cfa8", "#d99a70"];

export const PIEZAS_RELATO = {
  globo(o) { // texto, tamano (px de la letra), halo (color), cola izq|der|ninguna, fuerza (del halo)
    const tam = o.tamano ?? 46, w = Math.max(400, String(o.texto ?? "").length * tam * 0.7 + tam * 3);
    return centrado(w, tam * 3.2, burbuja(o.texto ?? "¡Hola!", { tam, halo: o.halo, cola: o.cola, fuerza: o.fuerza ?? 1 }));
  },
  globos(o) { // muchas voces: textos [..], progreso 0-1 (cuántas han salido), ancho, alto, tamano, desde [x, y], semilla
    const textos = o.textos || VOCES, n = textos.length, p = lim(o.progreso ?? 1) * n, w = o.ancho ?? 1400, h = o.alto ?? 700;
    const r = azar(o.semilla ?? 9), t = o.t || 0, [ox, oy] = o.desde || [0, h * 0.4];
    const items = textos.map((tx, i) => ({ tx, i, x: (r() - 0.5) * w, y: (r() - 0.5) * h, d: r(), rot: (r() - 0.5) * 16 }));
    items.sort((a, b) => a.d - b.d);   // los lejanos (pequeños) primero
    return items.map(({ tx, i, x, y, d, rot }) => {
      const u = lim(p - i); if (u <= 0) return "";
      const e = rebote(u), sx = ox + (x - ox) * suave(u), sy = oy + (y - oy) * suave(u) + 10 * Math.sin(t * 1.2 + i * 1.7);
      const s = (0.45 + 0.75 * d) * e, tam = o.tamano ?? 44, bw = Math.max(300, tx.length * tam * 0.7 + tam * 3);
      return `<g transform="translate(${n1(sx)} ${n1(sy)}) rotate(${n1(rot)}) scale(${s.toFixed(3)})" opacity="${(0.55 + 0.45 * d).toFixed(2)}" ${d < 0.22 ? `style="filter:blur(${n1((0.22 - d) * 14)}px)"` : ""}>${centrado(bw, tam * 3.2, burbuja(tx, { tam, halo: o.halo, cola: i % 2 ? "der" : "izq", fuerza: 0.6 }))}</g>`;
    }).join("");
  },
  dato(o) { // la cifra en vidrio oscuro: valor (se anima), unidad, decimales, texto (en vez del número), tamano
    const tam = o.tamano ?? 120, dec = o.decimales ?? 0;
    const num = o.texto ?? Number(o.valor ?? 0).toLocaleString("es", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    const uni = o.unidad ? `<span style="font:700 ${tam * 0.42}px Poppins;margin-left:${tam * 0.14}px;opacity:.95">${esc(o.unidad)}</span>` : "";
    return centrado(Math.max(tam * 9, String(num).length * tam * 0.62 + (o.unidad ? o.unidad.length * tam * 0.3 : 0) + tam * 1.5), tam * 2.2, `<div style="display:inline-flex;align-items:baseline;padding:${tam * 0.1}px ${tam * 0.32}px;border-radius:${tam * 0.26}px;background:rgba(22,20,26,.62);border:2px solid rgba(255,255,255,.12);box-shadow:0 ${tam * 0.1}px ${tam * 0.4}px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08);color:#fff;white-space:nowrap">
      <span style="font:800 ${tam}px/1.1 Poppins;letter-spacing:-1px">${esc(num)}</span>${uni}</div>`);
  },
  multitud(o) { // GRANDE: desde la fila del fondo (y 0) hasta la de delante (y = alto). ancho, alto, densidad, luces 0-1, brazos 0-1, banderas (n), semilla
    const W = o.ancho ?? ANCHO * 1.2, H = o.alto ?? ALTO * 0.4, filas = o.filas ?? 16, dens = o.densidad ?? 1, t = o.t || 0;
    const r = azar(o.semilla ?? 4), partes = [];
    partes.push(`<defs>${lin(`mh${o.semilla ?? 4}`, [[0, "#c9a070", 0.35], [0.4, "#3a2a1e", 0]])}</defs><rect x="${-W / 2}" y="-20" width="${W}" height="${n1(H * 0.5)}" fill="url(#mh${o.semilla ?? 4})"/>`);
    let banderas = o.banderas ?? 14, nLuces = 0;
    for (let f = 0; f < filas; f++) {
      const u = f / (filas - 1), y = H * Math.pow(u, 1.25), s = 7 + 34 * Math.pow(u, 1.5), dx = s * 1.55 / dens;
      const tono = 22 + Math.round(u * 6);
      for (let x = -W / 2 + r() * dx; x < W / 2; x += dx * (0.7 + r() * 0.6)) {
        const yy = y + (r() - 0.5) * s * 0.6, c = `hsl(${20 + r() * 15},${15 + r() * 10}%,${tono * 0.45 + r() * 6}%)`;
        partes.push(`<path d="M ${n1(x - s * 0.55)} ${n1(yy + s * 2.2)} Q ${n1(x - s * 0.6)} ${n1(yy + s * 0.5)} ${n1(x)} ${n1(yy + s * 0.45)} Q ${n1(x + s * 0.6)} ${n1(yy + s * 0.5)} ${n1(x + s * 0.55)} ${n1(yy + s * 2.2)} Z" fill="${c}"/><circle cx="${n1(x)}" cy="${n1(yy)}" r="${n1(s * 0.38)}" fill="${c}"/>`);
        const q = r();
        if (u > 0.35 && q < (o.brazos ?? 0.06) * (0.6 + 0.4 * Math.sin(t * 2 + x))) partes.push(`<path d="M ${n1(x - s * 0.35)} ${n1(yy + s * 0.6)} L ${n1(x - s * 0.75)} ${n1(yy - s * 0.7)} M ${n1(x + s * 0.35)} ${n1(yy + s * 0.6)} L ${n1(x + s * 0.75)} ${n1(yy - s * 0.7)}" stroke="#d9c7ad" stroke-width="${n1(Math.max(1.2, s * 0.16))}" stroke-linecap="round" opacity="0.75"/>`);
        else if (q < (o.brazos ?? 0.06) + (o.luces ?? 0.06)) {
          const op = (0.55 + 0.45 * Math.sin(t * 3 + x * 0.1)).toFixed(2), lx = x + s * 0.4, ly = yy - s * 0.3;
          partes.push(`<rect x="${n1(lx - s * 0.12)}" y="${n1(ly - s * 0.2)}" width="${n1(s * 0.24)}" height="${n1(s * 0.4)}" rx="2" fill="#fffbea" opacity="${op}"/>`);
          if (nLuces++ < 70) partes.push(`<circle cx="${n1(lx)}" cy="${n1(ly)}" r="${n1(s * 1.6)}" fill="#fff6dc" opacity="${(op * 0.35).toFixed(2)}" style="filter:blur(${n1(s * 0.8)}px)"/>`);
        } else if (banderas > 0 && r() < 0.012 && u > 0.2) {
          banderas--;
          const cols = [["#d22", "#fff", "#1f8a4c"], ["#000", "#d00", "#fc0"], ["#fff", "#d11"], ["#fd0", "#fff"], ["#0055a4", "#fff", "#ef4135"], ["#c60b1e", "#ffc400", "#c60b1e"]][Math.floor(r() * 6)];
          const fx = x + s * 0.3, fy = yy - s * 1.6, fw = s * 1.3, fh = s * 0.85, ond = Math.sin(t * 4 + x) * s * 0.08;
          partes.push(`<line x1="${n1(fx)}" y1="${n1(yy + s)}" x2="${n1(fx)}" y2="${n1(fy)}" stroke="#ddd" stroke-width="${n1(Math.max(1, s * 0.08))}"/>`
            + cols.map((c, k) => `<rect x="${n1(fx)}" y="${n1(fy + (k * fh) / cols.length + ond)}" width="${n1(fw)}" height="${n1(fh / cols.length + 0.5)}" fill="${c}"/>`).join(""));
        }
      }
    }
    return partes.join("");
  },
  fachada(o) { // GRANDE, apoyada en el suelo (y 0 = la base). ancho, alto, cupula (true), columnas, luz 0-1 (el balcón), emblema llaves|cruz|ninguno, figura (vestuario o null), brazos 0-1
    const W = o.ancho ?? 1500, H = o.alto ?? 520, nc = o.columnas ?? 10, L = lim(o.luz ?? 1), id = uid("fa");
    const cw = W * 0.024, colX = (i) => -W / 2 + W * 0.06 + (i * (W * 0.88)) / (nc - 1);
    const partes = [`<defs>${lin(id + "m", [[0, "#bba783"], [0.6, "#d6c39c"], [1, "#e6d3ae"]])}${lin(id + "c", [[0, "#f6e8c8"], [0.5, "#ddc8a2"], [1, "#a8916c"]], 0, 0, 1, 0)}${lin(id + "d", [[0, "#dfe6ee"], [0.6, "#9aa6b6"], [1, "#6b7688"]], 0, 0, 1, 0.3)}${rad(id + "b", [[0, "#ffe6a8"], [0.5, "#ffb24a"], [1, "#d06a1c"]], 0.5, 0.7, 0.75)}</defs>`];
    if (o.cupula !== false) {
      const R = W * 0.13, cy = -H - R * 0.25;
      partes.push(luz(0, cy - R * 0.3, R * 1.4, "#9fb0d8", 0.25),
        `<rect x="${n1(-R * 0.95)}" y="${n1(cy)}" width="${n1(R * 1.9)}" height="${n1(R * 0.45)}" fill="#cfc3a8"/>`,
        `<path d="M ${n1(-R)} ${n1(cy)} A ${n1(R)} ${n1(R * 1.05)} 0 0 1 ${n1(R)} ${n1(cy)} Z" fill="url(#${id}d)" opacity="0.95"/>`,
        Array.from({ length: 9 }, (_, i) => { const a = -R + (i + 1) * (R * 2) / 10; return `<path d="M ${n1(a)} ${n1(cy)} Q ${n1(a * 0.55)} ${n1(cy - R * 0.85)} 0 ${n1(cy - R * 1.02)}" fill="none" stroke="#5f6a7c" stroke-width="2" opacity="0.5"/>`; }).join(""),
        `<rect x="${n1(-R * 0.12)}" y="${n1(cy - R * 1.28)}" width="${n1(R * 0.24)}" height="${n1(R * 0.28)}" fill="#e6d6b4"/><path d="M ${n1(-R * 0.15)} ${n1(cy - R * 1.28)} Q 0 ${n1(cy - R * 1.45)} ${n1(R * 0.15)} ${n1(cy - R * 1.28)} Z" fill="#c9ccd4"/>`,
        `<path d="M 0 ${n1(cy - R * 1.42)} v ${n1(-R * 0.22)} M ${n1(-R * 0.06)} ${n1(cy - R * 1.56)} h ${n1(R * 0.12)}" stroke="#f2c14e" stroke-width="5"/>`, luz(0, cy - R * 1.2, R * 0.25, "#ffe7a6", 0.5));
    }
    partes.push(`<rect x="${-W / 2}" y="${-H}" width="${W}" height="${H}" fill="url(#${id}m)"/>`, vetas(-W / 2, -H, W, H, 26, "#9c8462", 13, 0.2),
      `<rect x="${-W / 2 - 10}" y="${-H}" width="${W + 20}" height="${H * 0.08}" fill="#bba680"/><rect x="${-W / 2 - 14}" y="${n1(-H * 0.92)}" width="${W + 28}" height="${n1(H * 0.025)}" fill="#f2e2c0"/>`,
      Array.from({ length: Math.floor(W / 44) }, (_, i) => `<rect x="${n1(-W / 2 + 10 + i * 44)}" y="${n1(-H - 18)}" width="24" height="20" fill="#c4ae88"/>`).join(""));
    // ventanas y puertas entre columnas
    for (let i = 0; i < nc - 1; i++) {
      const x0 = colX(i) + cw, x1 = colX(i + 1) - cw, m = (x0 + x1) / 2, ww = (x1 - x0) * 0.55, centro = i === Math.floor((nc - 1) / 2);
      if (centro) continue;
      partes.push(`<rect x="${n1(m - ww / 2 - 5)}" y="${n1(-H * 0.8 - 5)}" width="${n1(ww + 10)}" height="${n1(H * 0.13 + 10)}" fill="#c2ab84"/><rect x="${n1(m - ww / 2)}" y="${n1(-H * 0.8)}" width="${n1(ww)}" height="${n1(H * 0.13)}" fill="#4a3324"/>`,
        `<rect x="${n1(m - ww / 2 - 5)}" y="${n1(-H * 0.55 - 5)}" width="${n1(ww + 10)}" height="${n1(H * 0.14 + 10)}" fill="#c2ab84"/><rect x="${n1(m - ww / 2)}" y="${n1(-H * 0.55)}" width="${n1(ww)}" height="${n1(H * 0.14)}" fill="#4a3324"/>`);
      if (i % 2 === 0) { const dw = (x1 - x0) * 0.62, dh = H * 0.28; partes.push(`<path d="M ${n1(m - dw / 2)} 0 V ${n1(-dh + dw / 2)} A ${n1(dw / 2)} ${n1(dw / 2)} 0 0 1 ${n1(m + dw / 2)} ${n1(-dh + dw / 2)} V 0 Z" fill="#2a1c14"/>`); }
    }
    for (let i = 0; i < nc; i++) partes.push(`<rect x="${n1(colX(i) - cw)}" y="${n1(-H * 0.89)}" width="${n1(cw * 2)}" height="${n1(H * 0.89 - 14)}" fill="url(#${id}c)"/><rect x="${n1(colX(i) - cw * 1.3)}" y="${n1(-H * 0.9)}" width="${n1(cw * 2.6)}" height="${n1(H * 0.03)}" fill="#ead9b6"/><rect x="${n1(colX(i) - cw * 1.3)}" y="-16" width="${n1(cw * 2.6)}" height="16" fill="#cdb894"/>`);
    // el centro: frontón, balcón encendido con su tapiz y la puerta
    const bx = W * 0.055, by = -H * 0.42;
    partes.push(`<path d="M ${n1(-W * 0.13)} ${n1(-H * 0.6)} L 0 ${n1(-H * 0.72)} L ${n1(W * 0.13)} ${n1(-H * 0.6)} Z" fill="#e8d7b4" stroke="#bfa880" stroke-width="5"/>`,
      `<path d="M ${n1(-bx)} ${n1(by)} V ${n1(by - H * 0.1)} A ${n1(bx)} ${n1(bx)} 0 0 1 ${n1(bx)} ${n1(by - H * 0.1)} V ${n1(by)} Z" fill="url(#${id}b)" opacity="${0.35 + 0.65 * L}"/>`, luz(0, by - H * 0.08, bx * 2.2, "#ffbe5c", 0.55 * L));
    if (o.figura) partes.push(`<g transform="translate(0 ${n1(by + 4)}) scale(${n1(bx / 260)})">${PIEZAS_RELATO.figura({ vestuario: o.figura, brazos: o.brazos ?? 1, t: o.t, corte: true })}</g>`);
    partes.push(`<rect x="${n1(-bx * 1.25)}" y="${n1(by)}" width="${n1(bx * 2.5)}" height="${n1(H * 0.02)}" fill="#efe0c0"/>`, tapiz(0, by + H * 0.02, bx * 2.1, H * 0.12, o.emblema),
      `<path d="M ${n1(-bx * 0.8)} 0 V ${n1(-H * 0.2)} A ${n1(bx * 0.8)} ${n1(bx * 0.8)} 0 0 1 ${n1(bx * 0.8)} ${n1(-H * 0.2)} V 0 Z" fill="#2a1c14"/>`,
      // luces cálidas al pie de la fachada
      Array.from({ length: 8 }, (_, i) => luz(-W / 2 + (i + 0.5) * (W / 8), -10, W * 0.05, "#ffd08a", 0.45)).join(""));
    return partes.join("");
  },
  balcon(o) { // primer plano del balcón: ~900 × 1100 a escala 1. luz 0-1, emblema llaves|cruz|ninguno, figura (vestuario), brazos 0-1
    const L = lim(o.luz ?? 1), id = uid("bc"), w = 640, aH = 760;
    return `<defs>${rad(id, [[0, "#ffe9b0"], [0.45, "#ffb44e"], [1, "#c4621c"]], 0.5, 0.75, 0.8)}${lin(id + "p", [[0, "#f0e0bf"], [0.5, "#dcc59e"], [1, "#b39a74"]], 0, 0, 1, 0)}</defs>
      <rect x="-520" y="-640" width="1040" height="1200" fill="#d6c19c"/>${vetas(-520, -640, 1040, 1200, 18, "#9c8462", 17, 0.2)}
      <rect x="-500" y="-640" width="150" height="1200" fill="url(#${id}p)"/><rect x="350" y="-640" width="150" height="1200" fill="url(#${id}p)"/>
      <path d="M ${-w / 2 - 30} 160 V ${-aH / 2 + w / 2 - 30} A ${w / 2 + 30} ${w / 2 + 30} 0 0 1 ${w / 2 + 30} ${-aH / 2 + w / 2 - 30} V 160 Z" fill="#c7b089"/>
      <path d="M ${-w / 2} 160 V ${-aH / 2 + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${w / 2} ${-aH / 2 + w / 2} V 160 Z" fill="url(#${id})" opacity="${0.4 + 0.6 * L}"/>
      ${luz(0, -40, 360, "#ffc260", 0.5 * L)}
      ${o.figura ? `<g transform="translate(0 165) scale(0.8)">${PIEZAS_RELATO.figura({ vestuario: o.figura, brazos: o.brazos ?? 1, t: o.t, corte: true })}</g>` : ""}
      <rect x="-420" y="150" width="840" height="34" rx="6" fill="#f3e6c8"/><rect x="-420" y="178" width="840" height="10" fill="#bda57e"/>
      ${tapiz(0, 188, 620, 470, o.emblema)}`;
  },
  figura(o) { // ver PARAMETROS_RELATO.figura
    const v = { ...(VESTUARIOS[o.vestuario] || VESTUARIOS.monje) }, id = uid("fg"), t = o.t || 0, b = lim(o.brazos ?? 0);
    if (o.color) v.tunica = [tono(o.color, 1.15), tono(o.color, 0.7)];
    if (o.pelo) v.pelo = o.pelo;
    if (o.capucha === false) delete v.capucha;
    if (o.rayos === false) delete v.rayos;
    const sil = v.silueta, tun = sil ? ["#4a2a5e", "#22102c"] : v.tunica, borde = sil ? "#140818" : tono(tun[1], 0.55);
    const manga = sil ? "#3a1f4a" : v.manga || tun[0], piel = sil ? ["#3a1f4a", "#22102c"] : PIEL, pose = o.pose || "quieta";
    const barba = o.barba ?? v.barba ?? "no", cara = o.cara || (o.ojos === "abiertos" ? "atenta" : "serena"), K = v.nino ? 0.72 : 1;
    const LN = TINTA_R, lw = 4;
    // -------- cuerpo: túnica de campana, con degradado, textura de manchas, pliegues y contorno
    const robe = "M -58 -74 Q 0 -92 58 -74 Q 74 40 104 196 Q 0 214 -104 196 Q -74 40 -58 -74 Z";
    const cuerpo = `<path d="${robe}" fill="url(#${id}t)"/><path d="${robe}" fill="url(#texRel)" opacity="${sil ? 0.06 : 0.14}"/>
      ${o.corte ? "" : [-48, -18, 14, 44].map((x) => `<path d="M ${x} 46 L ${x * 1.25} 198" stroke="${borde}" stroke-width="3" opacity="0.5"/>`).join("")}
      <path d="${robe}" fill="none" stroke="${LN}" stroke-width="${lw}" stroke-linejoin="round"/>`;
    const brilloPecho = lim(o.brillo ?? 0) > 0 ? `<clipPath id="${id}c"><path d="${robe}"/></clipPath><g clip-path="url(#${id}c)"><ellipse cx="0" cy="10" rx="90" ry="120" fill="url(#${id}g)" opacity="${lim(o.brillo)}"/></g>` : "";
    // -------- brazos: tubos con contorno y mano redonda
    const tubo = (d) => `<path d="${d}" stroke="${LN}" stroke-width="42" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${manga}" stroke-width="33" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const mano = (x, y) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="19" fill="${piel[0]}" stroke="${LN}" stroke-width="${lw}"/>`;
    let brazosAtras = "", brazosDelante = "";
    if (pose === "carga" || pose === "abraza") {
      brazosDelante = tubo("M -58 -60 Q -96 40 -20 58 Q 40 66 70 20") + mano(72, 18) + tubo("M 58 -60 Q 92 -20 50 -40 Q 0 -60 -40 6") + mano(-40, 8);
    } else if (pose === "esconde") {
      brazosDelante = tubo("M -58 -60 Q -80 30 -10 40 L 40 34") + tubo("M 58 -60 Q 80 40 10 48 L -36 44") + mano(-30, 46);
    } else if (pose === "bendice") {
      brazosAtras = tubo("M 54 -62 L 120 -150") + mano(128, -160);
      brazosDelante = tubo("M -54 -62 Q -74 0 -16 -34") + mano(-14, -36);
    } else if (pose === "reza") {
      brazosDelante = tubo("M -58 -60 Q -70 0 -10 -6") + tubo("M 58 -60 Q 70 0 10 -6") + `<ellipse cx="0" cy="-14" rx="16" ry="26" fill="${piel[0]}" stroke="${LN}" stroke-width="${lw}"/>`;
    } else {
      const brazo = (lado) => {
        const sx = lado * 54, sy = -62; let ang = 96 - b * 150 + Math.sin(t * 2 + lado) * 3 * b;
        if (pose === "senala" && lado === 1) ang = -4;
        const a = (ang * Math.PI) / 180, l = 132, hx = sx + lado * Math.cos(a) * l, hy = sy + Math.sin(a) * l;
        return tubo(`M ${sx} ${sy} L ${n1(hx)} ${n1(hy)}`) + mano(hx + lado * Math.cos(a) * 12, hy + Math.sin(a) * 12);
      };
      // los brazos caídos van delante del cuerpo (como en las referencias); los levantados, detrás
      if (b > 0.5) brazosAtras = brazo(-1) + brazo(1); else brazosDelante = brazo(-1) + brazo(1);
    }
    // -------- cabeza: orejas, óvalo, rubor, ojos según la emoción, nariz de una curva, boca
    const cy = -132, ojos = {
      serena: `<path d="M -27 ${cy - 4} q 9 9 18 0 M 9 ${cy - 4} q 9 9 18 0" stroke="${LN}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      atenta: `<circle cx="-17" cy="${cy - 4}" r="6" fill="${LN}"/><circle cx="17" cy="${cy - 4}" r="6" fill="${LN}"/><circle cx="-15" cy="${cy - 6}" r="1.8" fill="#fff"/><circle cx="19" cy="${cy - 6}" r="1.8" fill="#fff"/>`,
      preocupada: `<circle cx="-17" cy="${cy - 2}" r="6" fill="${LN}"/><circle cx="17" cy="${cy - 2}" r="6" fill="${LN}"/><circle cx="-15" cy="${cy - 4}" r="1.8" fill="#fff"/><circle cx="19" cy="${cy - 4}" r="1.8" fill="#fff"/><path d="M -30 ${cy - 14} L -8 ${cy - 22} M 30 ${cy - 14} L 8 ${cy - 22}" stroke="${LN}" stroke-width="4" stroke-linecap="round"/>`,
      llora: `<path d="M -28 ${cy - 12} L -12 ${cy - 4} L -28 ${cy + 4} M 28 ${cy - 12} L 12 ${cy - 4} L 28 ${cy + 4}" stroke="${LN}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      feliz: `<path d="M -27 ${cy - 2} q 9 -10 18 0 M 9 ${cy - 2} q 9 -10 18 0" stroke="${LN}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      sorprendida: `<circle cx="-17" cy="${cy - 4}" r="7" fill="${LN}"/><circle cx="17" cy="${cy - 4}" r="7" fill="${LN}"/>`,
    }[cara] || "";
    const boca = { serena: `M -10 ${cy + 26} q 10 6 20 0`, atenta: `M -9 ${cy + 26} h 18`, preocupada: `M -10 ${cy + 28} q 10 -6 20 0`, feliz: `M -14 ${cy + 22} q 14 14 28 0` }[cara];
    const bocaSVG = cara === "llora" ? `<ellipse cx="0" cy="${cy + 26}" rx="13" ry="10" fill="#5a1e1e"/>${[-1, 1].map((l) => { const u = (t * 0.9 + (l > 0 ? 0.5 : 0)) % 1; return `<ellipse cx="${l * 30}" cy="${n1(cy + 6 + u * 40)}" rx="5" ry="7" fill="#9fd4ff" opacity="${n1(1 - u)}"/>`; }).join("")}`
      : cara === "sorprendida" ? `<ellipse cx="0" cy="${cy + 26}" rx="9" ry="12" fill="#5a1e1e"/>` : `<path d="${boca}" stroke="${LN}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    const orejas = v.capucha || v.velo || sil ? "" : `<circle cx="-44" cy="${cy}" r="11" fill="${piel[1]}" stroke="${LN}" stroke-width="3"/><circle cx="44" cy="${cy}" r="11" fill="${piel[1]}" stroke="${LN}" stroke-width="3"/>`;
    const caraSVG = `${orejas}<ellipse cx="0" cy="${cy}" rx="44" ry="52" fill="url(#${id}p)" stroke="${LN}" stroke-width="${lw}"/>`
      + (sil ? "" : `<circle cx="-27" cy="${cy + 14}" r="10" fill="#e8806e" opacity="0.38"/><circle cx="27" cy="${cy + 14}" r="10" fill="#e8806e" opacity="0.38"/>${ojos}
        <path d="M 3 ${cy + 2} q -9 10 -2 15" stroke="${LN}" stroke-width="3" fill="none" stroke-linecap="round"/>${barba === "no" ? bocaSVG : ""}`);
    const pelo = v.pelo && !v.capucha && !v.velo && !sil ? `<path d="M -46 ${cy + 4} Q -50 ${cy - 62} 0 ${cy - 60} Q 50 ${cy - 62} 46 ${cy + 4} Q 40 ${cy - 34} 0 ${cy - 38} Q -40 ${cy - 34} -46 ${cy + 4} Z" fill="${v.pelo}" stroke="${LN}" stroke-width="3"/>`
      + (v.largo ? `<path d="M -46 ${cy - 10} Q -58 ${cy + 60} -50 ${cy + 120} L -34 ${cy + 120} Q -40 ${cy + 40} -36 ${cy - 20} Z M 46 ${cy - 10} Q 58 ${cy + 60} 50 ${cy + 120} L 34 ${cy + 120} Q 40 ${cy + 40} 36 ${cy - 20} Z" fill="${v.pelo}" stroke="${LN}" stroke-width="3"/>` : "") : "";
    const colorBarba = { oscura: "#3a2416", blanca: "#f2efe8", castaña: "#6a4428", gris: "#9a948c" }[barba] || "#3a2416";
    const barbaSVG = barba !== "no" && !sil ? `<path d="M -42 ${cy + 4} Q -44 ${cy + 70} 0 ${cy + 108} Q 44 ${cy + 70} 42 ${cy + 4} Q 30 ${cy + 20} 0 ${cy + 16} Q -30 ${cy + 20} -42 ${cy + 4} Z" fill="${colorBarba}" stroke="${LN}" stroke-width="3"/>` : "";
    // la capucha: alta, con su interior negro alrededor de la cara
    const capuchaAtras = v.capucha && !sil ? `<path d="M -74 -64 Q -80 ${cy - 96} 0 ${cy - 98} Q 80 ${cy - 96} 74 -64 Q 0 -44 -74 -64 Z" fill="${v.capucha}" stroke="${LN}" stroke-width="${lw}"/><path d="M -74 -64 Q -80 ${cy - 96} 0 ${cy - 98} Q 80 ${cy - 96} 74 -64 Q 0 -44 -74 -64 Z" fill="url(#texRel)" opacity="0.25"/>
      <ellipse cx="0" cy="${cy + 2}" rx="54" ry="66" fill="#100806"/>` : "";
    const capuchaCuello = v.capucha && !sil ? `<path d="M -72 -66 Q 0 -30 72 -66 Q 60 -40 0 -28 Q -60 -40 -72 -66 Z" fill="${tono(v.capucha, 0.85)}" stroke="${LN}" stroke-width="3"/>` : "";
    const extras = [];
    if (v.cinto && !o.corte) extras.push(v.cordon
      ? `<path d="M -76 34 Q 0 46 76 34" stroke="${v.cinto}" stroke-width="9" fill="none"/><path d="M -8 40 l -4 74 M 8 40 l 6 66" stroke="${v.cinto}" stroke-width="6" stroke-linecap="round"/><circle cx="-12" cy="116" r="8" fill="${v.cinto}"/><circle cx="14" cy="108" r="8" fill="${v.cinto}"/>`
      : `<path d="M -76 26 Q 0 38 76 26 L 78 48 Q 0 60 -78 48 Z" fill="${v.cinto}"/>`);
    if (v.bata) extras.push(`<path d="M -20 -80 L 0 -20 L 20 -80" fill="#6aa0c0" stroke="${LN}" stroke-width="3"/><path d="M 0 -20 V 190" stroke="${tono(tun[1], 0.8)}" stroke-width="4"/><rect x="24" y="0" width="34" height="40" rx="4" fill="none" stroke="${tono(tun[1], 0.8)}" stroke-width="3"/>`);
    if (v.esteto) extras.push(`<path d="M -34 -76 Q -46 0 -6 24 M 34 -76 Q 46 0 6 24" stroke="#2a2a2e" stroke-width="5" fill="none"/><circle cx="0" cy="30" r="12" fill="#c8ccd0" stroke="${LN}" stroke-width="3"/>`);
    if (v.capa) extras.push(`<path d="M -62 -78 Q 0 -94 62 -78 L 78 -24 Q 0 -6 -78 -24 Z" fill="${v.capa}" stroke="${LN}" stroke-width="3"/>`);
    if (v.cruz) extras.push(`<path d="M 0 -48 v 34 M -10 -36 h 20" stroke="#f2c14e" stroke-width="6" stroke-linecap="round"/>`);
    if (v.armino) extras.push(`<path d="M -62 -78 Q 0 -94 62 -78 L 66 -56 Q 0 -70 -66 -56 Z" fill="#f6f2ea" stroke="${LN}" stroke-width="3"/>`);
    const gorro = v.gorro && !sil ? `<path d="M -28 ${cy - 46} Q 0 ${cy - 64} 28 ${cy - 46} Q 0 ${cy - 40} -28 ${cy - 46} Z" fill="${v.gorro}" stroke="${LN}" stroke-width="2"/>` : "";
    const corona = v.corona || o.corona ? `<path d="M -34 ${cy - 44} L -34 ${cy - 72} L -18 ${cy - 56} L 0 ${cy - 80} L 18 ${cy - 56} L 34 ${cy - 72} L 34 ${cy - 44} Z" fill="#f2c14e" stroke="${sil ? "#140818" : LN}" stroke-width="3"/>${luz(0, cy - 60, 30, "#ffe08a", 0.4)}` : "";
    const casco = v.casco && !sil ? `<path d="M -50 ${cy - 4} Q -52 ${cy - 62} 0 ${cy - 62} Q 52 ${cy - 62} 50 ${cy - 4} L 38 ${cy - 4} L 38 ${cy - 24} L -38 ${cy - 24} L -38 ${cy - 4} Z" fill="#a9b1bb" stroke="${LN}" stroke-width="3"/><path d="M -6 ${cy - 62} Q 0 ${cy - 106} 40 ${cy - 102} Q 20 ${cy - 86} 10 ${cy - 62} Z" fill="#c42a2a" stroke="${LN}" stroke-width="3"/>` : "";
    const bebe = pose === "carga" ? `<g transform="translate(6 -10) rotate(-18)"><ellipse cx="0" cy="0" rx="66" ry="44" fill="#f6efe2" stroke="${LN}" stroke-width="${lw}"/>
      <circle cx="-26" cy="-10" r="30" fill="${PIEL[0]}" stroke="${LN}" stroke-width="3"/><path d="M -38 -12 q 5 5 10 0 M -22 -12 q 5 5 10 0" stroke="${LN}" stroke-width="2.5" fill="none"/>
      <circle cx="-42" cy="0" r="6" fill="#e8806e" opacity="0.5"/><circle cx="-12" cy="0" r="6" fill="#e8806e" opacity="0.5"/><path d="M -30 -40 q 6 -8 12 -2" stroke="${LN}" stroke-width="3" fill="none"/></g>${luz(0, -10, 80, "#fff3cf", 0.3)}` : "";
    // el velo (monjas, pañuelo de la pastorcita, manto de la Virgen) y la toca blanca alrededor de la cara
    const veloAtras = v.velo && !sil ? `<path d="M -72 -30 Q -90 ${cy - 92} 0 ${cy - 94} Q 90 ${cy - 92} 72 -30 L ${v.nino ? 58 : 84} ${v.nino ? -40 : 20} Q 0 ${v.nino ? -30 : 36} ${v.nino ? -58 : -84} ${v.nino ? -40 : 20} Z" fill="${v.velo}" stroke="${v.veloBorde || LN}" stroke-width="${v.veloBorde ? 6 : lw}"/>`
      + (v.toca ? `<ellipse cx="0" cy="${cy + 6}" rx="55" ry="65" fill="#f7f4ee" stroke="${LN}" stroke-width="3"/>` : `<ellipse cx="0" cy="${cy + 2}" rx="50" ry="60" fill="${tono(v.velo, 0.75)}"/>`) : "";
    const alas = v.alas ? [-1, 1].map((l) => `<path transform="scale(${l} 1)" d="M -36 -70 Q -200 -190 -226 -30 Q -196 40 -130 24 Q -160 -4 -104 -16 Q -132 -46 -40 -30 Z" fill="#fbf8f2" stroke="${LN}" stroke-width="${lw}"/><path transform="scale(${l} 1)" d="M -70 -60 Q -160 -130 -190 -40 M -80 -42 Q -150 -80 -170 -14" stroke="#d9d2c4" stroke-width="3" fill="none"/>`).join("") : "";
    const halo = v.brilla ? luz(0, -40, 250, "#fff1c4", 0.5) + luz(0, -120, 130, "#ffffff", 0.45) : "";
    const rayos = v.rayos ? `<path d="M -6 -30 L -120 330 L -10 330 Z" fill="#e8484a" opacity="0.55" style="filter:blur(4px)"/><path d="M 6 -30 L 10 330 L 130 330 Z" fill="#cfe6ff" opacity="0.6" style="filter:blur(4px)"/>` : "";
    const aureola = o.aureola ?? v.aureola ? `<ellipse cx="0" cy="${cy - 10}" rx="80" ry="80" fill="none" stroke="#ffd36a" stroke-width="10" opacity="0.9"/>${luz(0, cy - 10, 96, "#ffd36a", 0.45)}` : "";
    const rim = sil ? `<path d="M -58 -74 Q -74 40 -104 196" stroke="#ffb86a" stroke-width="6" fill="none" opacity="0.7"/>` : "";
    const g = `<defs>${lin(id + "t", [[0, tun[0]], [1, tun[1]]], 0, 0, 1, 0.5)}${lin(id + "p", [[0, piel[0]], [1, piel[1]]], 0.2, 0, 0.9, 1)}${rad(id + "g", [[0, "#ffd88a", 0.9], [1, "#ffb04a", 0]])}${TEXTURA}</defs>
      ${halo}${alas}${aureola}${o.corte ? "" : `<ellipse cx="0" cy="200" rx="120" ry="16" fill="#000" opacity="0.3" style="filter:blur(8px)"/>`}
      ${brazosAtras}${capuchaAtras}${veloAtras}${cuerpo}${brilloPecho}${rayos}${extras.join("")}${capuchaCuello}${brazosDelante}${bebe}${caraSVG}${barbaSVG}${pelo}${gorro}${corona}${casco}${rim}`;
    return `<g transform="scale(${K}) translate(0 ${v.nino ? 78 : 0})">${g}</g>`;
  },
  bebe(o) { // primerísimo primer plano: cara (duerme|llora|sonrie), ≈ 600 de alto a escala 1
    const id = uid("bb"), t = o.t || 0, c = o.cara || "duerme", LN = TINTA_R;
    const ojos = c === "llora" ? `<path d="M -110 -40 L -50 -10 L -110 20 M 110 -40 L 50 -10 L 110 20" stroke="${LN}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      : c === "sonrie" ? `<path d="M -110 -10 q 30 -36 60 0 M 50 -10 q 30 -36 60 0" stroke="${LN}" stroke-width="14" fill="none" stroke-linecap="round"/>`
      : `<path d="M -110 -20 q 30 30 60 0 M 50 -20 q 30 30 60 0" stroke="${LN}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    const boca = c === "llora" ? `<ellipse cx="20" cy="90" rx="62" ry="54" fill="#5e1c1c"/><ellipse cx="26" cy="112" rx="34" ry="22" fill="#e88a8a"/>`
      : c === "sonrie" ? `<path d="M -40 70 q 40 50 80 0" stroke="${LN}" stroke-width="12" fill="none" stroke-linecap="round"/>` : `<path d="M -22 80 q 22 14 44 0" stroke="${LN}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    const lagrimas = c === "llora" ? [[-150, 30, 0], [140, -30, 0.4], [-120, 130, 0.7], [170, 60, 0.2]].map(([x, y, f]) => { const u = (t * 0.7 + f) % 1;
      return `<ellipse cx="${x}" cy="${n1(y + u * 90)}" rx="18" ry="24" fill="#a8d8ff" opacity="${n1(1 - u * 0.8)}"/>`; }).join("") : "";
    return `<defs>${rad(id, [[0, "#fde0c6"], [0.7, "#f2bf9a"], [1, "#e0a27c"]], 0.45, 0.4, 0.65)}</defs>
      <circle r="300" fill="#f3ead8"/><circle r="300" fill="url(#texRel)" opacity="0.12"/>
      <circle r="240" fill="url(#${id})"/><circle cx="-130" cy="60" r="58" fill="#f39a86" opacity="0.5"/><circle cx="130" cy="20" r="58" fill="#f39a86" opacity="0.5"/>
      <path d="M -60 -190 q 0 -40 40 -36 q 30 4 20 30" stroke="${LN}" stroke-width="14" fill="none" stroke-linecap="round"/>
      ${ojos}${boca}${lagrimas}`;
  },
  oveja(o) { // mira izquierda|derecha, t (respira)
    const f = o.mira === "derecha" ? -1 : 1, LN = TINTA_R, r = 1 + 0.015 * Math.sin((o.t || 0) * 2);
    const lana = [[-60, -10, 52], [0, -30, 58], [60, -10, 52], [-30, 30, 50], [40, 30, 50], [80, 20, 40], [-80, 20, 40]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#f4efe4" stroke="${LN}" stroke-width="4"/>`).join("");
    return `<g transform="scale(${f * r} ${r})"><ellipse cx="0" cy="120" rx="130" ry="14" fill="#000" opacity="0.25" style="filter:blur(6px)"/>
      ${[-60, -25, 30, 65].map((x) => `<rect x="${x - 9}" y="40" width="18" height="80" rx="8" fill="#3a2a22" stroke="${LN}" stroke-width="3"/>`).join("")}
      ${lana}${[[-60, -10, 52], [0, -30, 58], [60, -10, 52]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr - 4}" fill="#f4efe4"/>`).join("")}<rect x="-90" y="-40" width="180" height="80" fill="#f4efe4"/>
      <ellipse cx="-130" cy="-20" rx="34" ry="44" fill="#3a2a22" stroke="${LN}" stroke-width="4"/><ellipse cx="-160" cy="-34" rx="18" ry="9" fill="#3a2a22" stroke="${LN}" stroke-width="3" transform="rotate(-20 -160 -34)"/>
      <circle cx="-138" cy="-28" r="5" fill="#fff"/><circle cx="-118" cy="-62" r="22" fill="#f4efe4" stroke="${LN}" stroke-width="3"/></g>`;
  },
  encina(o) { // el árbol de Fátima: tronco y copa redonda de manchas verdes, ≈ 520 de alto
    const LN = TINTA_R, id = uid("en"), r = azar(o.semilla ?? 3);
    const copa = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, x = Math.cos(a) * 120, y = -250 + Math.sin(a) * 80; return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(90 + r() * 30)}" fill="url(#${id})" stroke="${LN}" stroke-width="4"/>`; }).join("");
    return `<defs>${lin(id, [[0, "#6f9a4a"], [1, "#2e5a2a"]], 0, 0, 0.6, 1)}${TEXTURA}</defs><ellipse cx="0" cy="262" rx="190" ry="18" fill="#000" opacity="0.3" style="filter:blur(8px)"/>
      <path d="M -36 260 Q -30 60 -60 -120 L 60 -120 Q 30 60 40 260 Z" fill="#6b4a30" stroke="${LN}" stroke-width="4"/>${copa}<circle cx="0" cy="-250" r="130" fill="url(#${id})"/><circle cx="0" cy="-250" r="190" fill="url(#texRel)" opacity="0.12"/>`;
  },
  alma(o) { // un alma «como brasa transparente»: forma humana que arde desde dentro. tono negra|bronceada, t
    const t = o.t || 0, id = uid("al"), c = o.tono === "negra" ? ["#3a1206", "#120402"] : ["#c2501a", "#5a1a08"];
    const llamas = Array.from({ length: 5 }, (_, i) => { const u = (t * 1.4 + i * 0.21) % 1, x = -30 + i * 15 + Math.sin(t * 5 + i) * 6;
      return `<path d="M ${n1(x - 10)} ${n1(80 - u * 180)} q 10 -40 0 -60 q 18 30 10 60 z" fill="#ffb03a" opacity="${n1(0.8 * (1 - u))}"/>`; }).join("");
    // cabeza y cuerpo, cada uno con su degradado (brasa: clara en el centro, oscura y transparente en el borde)
    const cuerpo = "M -50 -78 Q 0 -98 50 -78 Q 72 40 40 150 L -40 150 Q -72 40 -50 -78 Z";
    return `<defs>${rad(id, [[0, "#ffd27a", 0.95], [0.55, c[0], 0.8], [1, c[1], 0.4]], 0.5, 0.45, 0.62)}<clipPath id="${id}c"><path d="${cuerpo}"/></clipPath></defs>
      ${luz(0, -20, 150, "#ff7a2a", 0.4)}<circle cx="0" cy="-118" r="40" fill="url(#${id})" style="filter:blur(1.5px)"/><path d="${cuerpo}" fill="url(#${id})" style="filter:blur(1.5px)"/><g clip-path="url(#${id}c)">${llamas}</g>`;
  },
  letrero(o) { // el letrero de peligro en su poste: texto («PELIGRO|PRECIPICIO»), brillo 0-1 (le dan los faros)
    const LN = TINTA_R, lineas = String(o.texto ?? "PELIGRO|PRECIPICIO").split("|"), br = lim(o.brillo ?? 0.6);
    return `<rect x="-14" y="0" width="28" height="300" fill="#6b5a4a" stroke="${LN}" stroke-width="4"/>${luz(0, -120, 260, "#fff3b0", 0.35 * br)}
      <rect x="-230" y="-260" width="460" height="260" rx="22" fill="#f2c230" stroke="${LN}" stroke-width="8"/><rect x="-212" y="-242" width="424" height="224" rx="14" fill="none" stroke="#1a1208" stroke-width="6"/>
      ${lineas.map((l, i) => `<text x="0" y="${-260 + 260 / 2 + (i - (lineas.length - 1) / 2) * 76 + 26}" text-anchor="middle" font-family="Anton" font-size="72" fill="#1a1208" letter-spacing="3">${esc(l)}</text>`).join("")}`;
  },
  convento(o) { // un convento pequeño: muros blancos, tejado rojo y campanario con cruz (≈ 360 de alto)
    const LN = TINTA_R;
    return `<defs>${TEXTURA}</defs><ellipse cx="0" cy="182" rx="230" ry="16" fill="#000" opacity="0.25" style="filter:blur(6px)"/>
      <rect x="-200" y="20" width="300" height="160" fill="#f1e8d8" stroke="${LN}" stroke-width="4"/><path d="M -214 24 L -50 -60 L 114 24 Z" fill="#c4553a" stroke="${LN}" stroke-width="4"/>
      <rect x="100" y="-90" width="100" height="270" fill="#ece2cf" stroke="${LN}" stroke-width="4"/><path d="M 92 -86 L 150 -150 L 208 -86 Z" fill="#c4553a" stroke="${LN}" stroke-width="4"/>
      <path d="M 150 -150 v -46 M 134 -180 h 32" stroke="${LN}" stroke-width="7" stroke-linecap="round"/><path d="M 130 -40 v -20 a 20 20 0 0 1 40 0 v 20 z" fill="#3a2a1c"/>
      <path d="M -80 180 v -70 a 30 30 0 0 1 60 0 v 70 z" fill="#5a3a22" stroke="${LN}" stroke-width="4"/>${[-170, 30].map((x) => `<rect x="${x}" y="60" width="34" height="44" fill="#3a2a1c" stroke="${LN}" stroke-width="3"/>`).join("")}
      <rect x="-200" y="20" width="400" height="160" fill="url(#texRel)" opacity="0.1"/>`;
  },
  suscribir(o) { // el llamado a suscribirse: canal, pulsa 0-1 (se anima: el cursor llega y pulsa), campana
    const canal = o.canal ?? "@canal", p = lim(o.pulsa ?? 0), hecho = p >= 0.75, ini = canal.replace(/^@/, "").split(/(?=[A-Z])/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
    const cx = 230 + (1 - suave(p / 0.7)) * 220, cy = 40 + (1 - suave(p / 0.7)) * 140, sc = p > 0.68 && p < 0.8 ? 0.85 : 1, camp = hecho ? Math.sin(((o.t || 0) * 14)) * 18 * Math.max(0, 1 - (p - 0.75) * 3) : 0;
    return `${centrado(1100, 260, `<div style="display:flex;align-items:center;gap:26px;padding:26px 34px;border-radius:30px;background:rgba(18,16,22,.78);box-shadow:0 18px 50px rgba(0,0,0,.45);border:2px solid rgba(255,255,255,.1)">
      <div style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff1c4,#e3a640 60%,#8a5a1a);display:flex;align-items:center;justify-content:center;font:800 40px Poppins;color:#3a2410;border:4px solid #fff3d6">${esc(ini)}</div>
      <div style="display:flex;flex-direction:column;gap:6px"><div style="font:800 46px Poppins;color:#fff">${esc(canal)}</div><div style="font:700 26px Poppins;color:#c9c3d6;white-space:nowrap">${esc(o.lema ?? "Historias de fe, contadas con calma")}</div></div>
      <div style="margin-left:18px;padding:18px 34px;border-radius:40px;font:800 34px Poppins;letter-spacing:1px;${hecho ? "background:#3a3a44;color:#e9e6f0" : "background:#e0262b;color:#fff;box-shadow:0 0 30px rgba(224,38,43,.55)"}">${hecho ? "✓ SUSCRITO" : "SUSCRIBIRSE"}</div>
      <div style="font-size:52px;transform:rotate(${n1(camp)}deg);transform-origin:50% 10%;opacity:${hecho ? 1 : 0.35}">🔔</div></div>`)}
      <g transform="translate(${n1(cx)} ${n1(cy)}) scale(${sc})"><path d="M 0 0 L 0 56 L 14 44 L 26 70 L 36 65 L 24 40 L 42 40 Z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/></g>
      ${p > 0.68 && p < 0.9 ? `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(20 + (p - 0.68) * 300)}" fill="none" stroke="#fff" stroke-width="4" opacity="${n1(1 - (p - 0.68) * 4.5)}"/>` : ""}`;
  },
  avion(o) { // colores [cola], rumbo izquierda|derecha, estela
    const cols = o.colores || ["#2b5fb4", "#ffffff", "#d23c3c"], id = uid("av"), f = o.rumbo === "derecha" ? -1 : 1;
    return `<g transform="scale(${f} 1)"><defs>${lin(id, [[0, "#ffffff"], [0.6, "#e9edf2"], [1, "#b8c1cc"]])}</defs>
      ${o.estela ? `<rect x="330" y="-14" width="700" height="18" fill="#fff" opacity="0.35" style="filter:blur(6px)"/>` : ""}
      <path d="M 40 10 L 200 150 L 250 150 L 160 10 Z" fill="#aeb8c4"/>
      <path d="M -330 0 Q -360 -40 -290 -48 L 300 -48 Q 340 -48 350 -20 L 350 20 Q 340 44 300 44 L -290 44 Q -360 40 -330 0 Z" fill="url(#${id})"/>
      <path d="M -305 -18 q 14 -14 34 -14 l 0 16 z" fill="#2c3a4c"/>
      ${Array.from({ length: 20 }, (_, i) => `<rect x="${-230 + i * 26}" y="-22" width="10" height="13" rx="3" fill="#2c3a4c"/>`).join("")}
      <path d="M -300 18 H 330" stroke="${cols[0]}" stroke-width="7"/><path d="M -300 26 H 330" stroke="${cols[cols.length - 1]}" stroke-width="5"/>
      <path d="M 240 -48 L 330 -170 L 375 -170 L 340 -48 Z" fill="${cols[0]}"/>${cols.slice(1).map((c, i) => `<path d="M ${300 + i * 22} -110 L ${333 + i * 14} -170 L ${347 + i * 14} -170 L ${314 + i * 22} -110 Z" fill="${c}"/>`).join("")}
      <path d="M 20 -10 L 170 -120 L 215 -120 L 140 -10 Z" fill="#c3ccd6"/>
      <rect x="40" y="40" width="110" height="40" rx="20" fill="#9aa5b2"/><ellipse cx="44" cy="60" rx="10" ry="18" fill="#3a4656"/></g>`;
  },
  vela(o) { // alto (de la vela), brillo 0-1
    const h = o.alto ?? 220, t = o.t || 0, fl = 1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 7.3), br = lim(o.brillo ?? 1), id = uid("vl");
    return `<defs>${lin(id, [[0, "#fffaf0"], [1, "#d9ccb4"]], 0, 0, 1, 0)}${rad(id + "f", [[0, "#ffffff"], [0.4, "#ffe27a"], [1, "#ff8a1c"]], 0.5, 0.7, 0.6)}</defs>
      ${luz(0, -h / 2 - 40, 140 * br, "#ffb24a", 0.45 * br)}
      <rect x="-28" y="${-h / 2}" width="56" height="${h}" rx="8" fill="url(#${id})"/><path d="M -28 ${-h / 2 + 4} q 10 30 6 50 q -2 10 6 0 q 6 -30 16 -40" fill="#fffdf6"/>
      <path d="M 0 ${-h / 2} v -12" stroke="#3a2a1c" stroke-width="4"/>
      <g transform="translate(0 ${-h / 2 - 14}) scale(${n1(fl)} ${n1(fl * (1 + 0.06 * Math.sin(t * 9)))})"><path d="M 0 -70 Q 22 -30 16 -8 Q 8 8 0 8 Q -8 8 -16 -8 Q -22 -30 0 -70 Z" fill="url(#${id}f)"/></g>
      ${luz(0, -h / 2 - 40, 34, "#fff1c4", 0.7)}`;
  },
  resplandor(o) { // rayos de luz: radio, rayos (n), color, velocidad (grados/s)
    const R = o.radio ?? 600, n = o.rayos ?? 20, c = o.color ?? "#ffd27a", g = ((o.t || 0) * (o.velocidad ?? 4) * Math.PI) / 180, id = uid("rs");
    return `<defs>${rad(id, [[0, "#fff", 1], [1, "#fff", 0]])}<mask id="${id}m"><circle r="${R}" fill="url(#${id})"/></mask></defs>
      <g mask="url(#${id}m)">${Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + g, b = a + (Math.PI / n) * 0.6;
        return `<path d="M 0 0 L ${n1(Math.cos(a) * R)} ${n1(Math.sin(a) * R)} L ${n1(Math.cos(b) * R)} ${n1(Math.sin(b) * R)} Z" fill="${c}" opacity="${i % 2 ? 0.25 : 0.45}"/>`; }).join("")}</g>
      ${luz(0, 0, R * 0.4, c, 0.55)}${luz(0, 0, R * 0.15, "#fffaf0", 0.7)}`;
  },
  documento(o) { // titulo, lineas [..], progreso 0-1 (se escribe solo), trazo cruz|ninguno, pie (texto pequeño abajo), ancho, alto
    const w = o.ancho ?? 560, h = o.alto ?? 720, p = lim(o.progreso ?? 1), id = uid("dc"), r = azar(o.semilla ?? 6);
    const lineas = o.lineas || [], total = lineas.reduce((a, l) => a + l.length, 0) || 1;
    let quedan = Math.round(p * total * (o.trazo && o.trazo !== "ninguno" ? 2 : 1));
    const texto = lineas.map((l, i) => { const vis = l.slice(0, Math.max(0, quedan)); quedan -= l.length; return `<text x="${-w / 2 + 50}" y="${-h / 2 + 150 + i * 52}" font-family="Nunito" font-weight="800" font-size="34" fill="#4a2e18" opacity="0.85">${esc(vis)}</text>`; }).join("");
    const pt = lim(p * 2 - 1);
    const cruz = o.trazo === "cruz" ? `<path d="M -40 -40 V -170 H 40 V -40 H 170 V 40 H 40 V 260 H -40 V 40 H -170 V -40 Z" fill="none" stroke="#4a2e18" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - pt).toFixed(3)}" transform="translate(0 40) scale(${n1(w / 700)})"/>` : "";
    return `<defs>${lin(id, [[0, "#f7ead0"], [1, "#e2cc9e"]], 0, 0, 1, 1)}</defs>
      <rect x="${-w / 2 + 14}" y="${-h / 2 + 18}" width="${w}" height="${h}" fill="#000" opacity="0.35" style="filter:blur(14px)"/>
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="url(#${id})"/>
      ${Array.from({ length: 6 }, () => luz(-w / 2 + r() * w, -h / 2 + r() * h, 30 + r() * 60, "#b08850", 0.15)).join("")}
      ${o.titulo ? `<text x="0" y="${-h / 2 + 80}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="40" fill="#4a2e18">${esc(o.titulo)}</text>` : ""}
      ${texto}${cruz}${o.pie ? `<text x="${-w / 2 + 50}" y="${h / 2 - 50}" font-family="Nunito" font-weight="800" font-size="26" font-style="italic" fill="#6a4a2c">${esc(o.pie)}</text>` : ""}`;
  },
  mapa(o) { // pergamino con mares: puntos [[x, y], ..] de -1 a 1, progreso 0-1 (cuántos se encienden), rutas (true: líneas entre puntos), etiqueta, ancho, alto, semilla
    const w = o.ancho ?? 1200, h = o.alto ?? 760, r = azar(o.semilla ?? 12), id = uid("mp"), t = o.t || 0;
    // una costa redondeada: puntos al azar alrededor de un centro, unidos con curvas suaves (por los puntos medios)
    const mancha = (cx, cy, R) => { const n = 11, P = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, rr = R * (0.65 + r() * 0.55); return [cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr * 0.8]; });
      const m = (i) => { const A = P[i % n], B = P[(i + 1) % n]; return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; };
      let d = `M ${n1(m(0)[0])} ${n1(m(0)[1])}`; for (let i = 1; i <= n; i++) d += ` Q ${n1(P[i % n][0])} ${n1(P[i % n][1])} ${n1(m(i)[0])} ${n1(m(i)[1])}`; return d + " Z"; };
    const mares = Array.from({ length: 5 }, () => `<path d="${mancha((r() - 0.5) * w * 0.8, (r() - 0.5) * h * 0.7, Math.min(w, h) * (0.1 + r() * 0.16))}" fill="#3f7fb8" stroke="#2a5a88" stroke-width="4" stroke-linejoin="round"/>`).join("");
    const pts = (o.puntos || []).map(([x, y]) => [x * w * 0.45, y * h * 0.45]), q = lim(o.progreso ?? 1) * pts.length;
    const rutas = o.rutas ? pts.slice(1).map((b, i) => { const a = pts[i], u = lim(q - i - 1); if (u <= 0) return ""; return `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(a[0] + (b[0] - a[0]) * u)}" y2="${n1(a[1] + (b[1] - a[1]) * u)}" stroke="#ffd76a" stroke-width="5" stroke-dasharray="14 10" opacity="0.9"/>`; }).join("") : "";
    const luces = pts.map(([x, y], i) => { const u = lim(q - i); if (u <= 0) return ""; const pul = 1 + 0.5 * ((t * 0.8 + i * 0.3) % 1);
      return `${luz(x, y, 40 * u, "#ffd76a", 0.6)}<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(10 * rebote(u))}" fill="#fff4c8"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(26 * pul)}" fill="none" stroke="#ffe7a0" stroke-width="2.5" opacity="${(0.8 * (2 - pul)).toFixed(2)}"/>`; }).join("");
    return `<defs>${lin(id, [[0, "#eedbb0"], [1, "#d6bb8a"]], 0, 0, 1, 1)}<clipPath id="${id}c"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="18"/></clipPath></defs>
      <rect x="${-w / 2 + 16}" y="${-h / 2 + 20}" width="${w}" height="${h}" rx="18" fill="#000" opacity="0.35" style="filter:blur(16px)"/>
      <g clip-path="url(#${id}c)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="url(#${id})"/>${mares}
        ${Array.from({ length: 8 }, () => luz((r() - 0.5) * w, (r() - 0.5) * h, 40 + r() * 80, "#a8824a", 0.15)).join("")}</g>
      ${rutas}${luces}${o.etiqueta ? `<g transform="translate(0 ${n1(h / 2 - 70)})">${PIEZAS_RELATO.dato({ texto: o.etiqueta, tamano: 54 })}</g>` : ""}`;
  },
  senalar(o) { // la mano que señala (acusa): la punta del dedo en (0, 0), el brazo hacia la izquierda; rot para orientarla. manga (color)
    const id = uid("sn"), manga = o.manga ?? "#6b4a34";
    return `<defs>${lin(id, [[0, PIEL[0]], [1, PIEL[1]]])}</defs>
      <rect x="-900" y="-80" width="560" height="170" rx="40" fill="${manga}"/><rect x="-380" y="-86" width="60" height="182" rx="20" fill="${manga}" opacity="0.85"/>
      <rect x="-340" y="-70" width="230" height="150" rx="56" fill="url(#${id})"/>
      <rect x="-150" y="-70" width="150" height="48" rx="24" fill="url(#${id})"/>
      <path d="M -300 -60 q 60 -50 110 -10" stroke="${PIEL[1]}" stroke-width="34" stroke-linecap="round" fill="none"/>
      ${[0, 1, 2].map((i) => `<path d="M -200 ${-10 + i * 30} h 60" stroke="${PIEL[1]}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`).join("")}`;
  },
  cruz(o) { // material madera|oro, brillo 0-1
    const oro = o.material === "oro", id = uid("cz"), br = lim(o.brillo ?? 1);
    const d = "M -34 -230 H 34 V -110 H 130 V -50 H 34 V 230 H -34 V -50 H -130 V -110 H -34 Z";
    return `<defs>${lin(id, oro ? [[0, "#fff1a6"], [0.5, "#e8b53a"], [1, "#9a6a12"]] : [[0, "#a87448"], [0.5, "#7a4e2c"], [1, "#4e2e16"]], 0, 0, 1, 0.3)}</defs>
      ${luz(0, -60, 220 * br, oro ? "#ffd66a" : "#ffc27a", 0.5 * br)}<path d="${d}" fill="url(#${id})"/>
      ${oro ? [[-0, -200], [100, -80], [-100, -80], [0, 190]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="16" fill="${["#c42a2a", "#2a6ac4", "#2a9a5a", "#c42a2a"][i]}"/>`).join("") : `<path d="M -20 -200 v 380 M 14 -180 v 360" stroke="#3a200e" stroke-width="3" opacity="0.4"/>`}`;
  },
  barca(o) { // la barca de pescadores (≈ 950 de ancho): balanceo (grados), gente [colores de túnica], dormido (Jesús en la popa), vela false, t
    const t = o.t || 0, LN = TINTA_R, id = uid("bc"), B = o.balanceo ?? 6, bal = B * Math.sin(t * 1.3), sube = B * 2.2 * Math.sin(t * 1.3 + 1);
    const gente = (o.gente || ["#7f9fcc", "#b07a4a", "#6a8a5a", "#a05a5a", "#8a7ab0"]).map((c, i, a) => { const x = -300 + (i * 480) / Math.max(1, a.length - 1), y = -50 - (i % 2) * 10, mira = Math.sin(t * 2 + i) * 6;
      const cara = o.miedo ? `<circle cx="-10" cy="-48" r="5" fill="${LN}"/><circle cx="10" cy="-48" r="5" fill="${LN}"/><ellipse cx="0" cy="-28" rx="6" ry="8" fill="#5a1e1e"/>` : `<circle cx="-10" cy="-48" r="4" fill="${LN}"/><circle cx="10" cy="-48" r="4" fill="${LN}"/><path d="M -7 -30 q 7 5 14 0" stroke="${LN}" stroke-width="3" fill="none"/>`;
      return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(mira)})"><path d="M -42 70 Q -40 -10 0 -16 Q 40 -10 42 70 Z" fill="${c}" stroke="${LN}" stroke-width="4"/><circle cx="0" cy="-46" r="30" fill="${PIEL[0]}" stroke="${LN}" stroke-width="4"/>
        <path d="M -30 -50 Q -28 -82 0 -80 Q 28 -82 30 -50 Q 20 -64 0 -64 Q -20 -64 -30 -50 Z" fill="#3a2416"/>${cara}</g>`; }).join("");
    const dormido = o.dormido ? `<g transform="translate(330 -34)">${luz(20, -20, 110, "#fff1c4", 0.4)}<ellipse cx="44" cy="-8" rx="46" ry="22" fill="#c8a878" stroke="${LN}" stroke-width="4"/><path d="M -130 22 Q -120 -30 10 -26 Q 34 -20 34 12 Z" fill="#f6f2e8" stroke="${LN}" stroke-width="4"/>
      <circle cx="44" cy="-34" r="28" fill="${PIEL[0]}" stroke="${LN}" stroke-width="4"/><path d="M 18 -46 Q 40 -74 72 -46 Q 68 -20 74 -6 Q 56 -30 30 -40 Z" fill="#6a4428" stroke="${LN}" stroke-width="3"/>
      <path d="M 28 -36 q 7 6 14 0" stroke="${LN}" stroke-width="3" fill="none"/></g>` : "";
    return `<g transform="translate(0 ${n1(sube)}) rotate(${n1(bal)})"><defs>${lin(id, [[0, "#8a5a32"], [1, "#4a2a14"]])}${TEXTURA}</defs>
      <path d="M -20 -40 V -380" stroke="#5a3a1e" stroke-width="16"/>${o.vela === false ? "" : `<path d="M -20 -360 L 170 -330 L -20 -100 Z" fill="#e6dcc4" stroke="${LN}" stroke-width="4"/>`}
      ${gente}${dormido}
      <path d="M -480 -40 Q -440 90 -300 110 L 320 110 Q 460 80 490 -60 Q 0 -10 -480 -40 Z" fill="url(#${id})" stroke="${LN}" stroke-width="5"/>
      <path d="M -480 -40 Q -440 90 -300 110 L 320 110 Q 460 80 490 -60 Q 0 -10 -480 -40 Z" fill="url(#texRel)" opacity="0.15"/>
      <path d="M -460 -20 Q 0 20 480 -40" stroke="#c8925a" stroke-width="10" fill="none"/>${[-300, -100, 100, 300].map((x) => `<path d="M ${x} 0 Q ${x + 10} 60 ${x} 104" stroke="#3a200e" stroke-width="3" opacity="0.5" fill="none"/>`).join("")}</g>`;
  },
  olas(o) { // olas de primer plano que tapan el casco: ancho, alto, fuerza 0-1, t
    const t = o.t || 0, w = o.ancho ?? 2200, h = o.alto ?? 300, f = o.fuerza ?? 1;
    const y = (x, j) => j * 40 + Math.sin(x * 0.008 + t * (1.4 + j * 0.3) + j * 2) * 50 * f + Math.sin(x * 0.025 - t * 2) * 14 * f;
    const capa = (j, c) => { let d = `M ${-w / 2} ${h}`; for (let x = -w / 2; x <= w / 2; x += 30) d += ` L ${x} ${n1(y(x, j))}`; return `<path d="${d} L ${w / 2} ${h} Z" fill="${c}"/>`; };
    const sp = Array.from({ length: 14 }, (_, i) => { const x = -w / 2 + ((i * 167 + t * 90) % w); return `<ellipse cx="${n1(x)}" cy="${n1(y(x, 0) - 4)}" rx="${26 + (i % 4) * 8}" ry="6" fill="#e6eef8" opacity="${n1(0.55 * f)}"/>`; }).join("");
    return capa(0, "#1c3052") + sp + capa(1, "#12223e") + capa(2, "#0a1428");
  },
  lluvia(o) { // lluvia por encima de la escena: ancho, alto, fuerza 0-1, t
    const t = o.t || 0, w = o.ancho ?? 1920, h = o.alto ?? 1080, r = azar(5), n = Math.round(160 * (o.fuerza ?? 1));
    return Array.from({ length: n }, () => { const x = ((r() * w + t * 240) % w) - w / 2, y = ((r() * h + t * 1300 * (0.8 + r() * 0.4)) % h) - h / 2;
      return `<path d="M ${n1(x)} ${n1(y)} l -16 44" stroke="#c8d4ee" stroke-width="2" opacity="${n1(0.3 + r() * 0.3)}"/>`; }).join("");
  },
  tumba(o) { // el sepulcro excavado en la roca con su piedra redonda (≈ 1040 de ancho): abierta 0-1 (se anima: la piedra rueda), luz 0-1 (sale de dentro)
    const LN = TINTA_R, a = lim(o.abierta ?? 0), L = lim(o.luz ?? 0), id = uid("tb"), px = -10 + suave(a) * 330, rot = suave(a) * 160;
    return `<defs>${lin(id, [[0, "#b8a488"], [1, "#6e5e4a"]])}${TEXTURA}</defs><ellipse cx="0" cy="232" rx="520" ry="30" fill="#000" opacity="0.3" style="filter:blur(10px)"/>
      <path d="M -520 230 Q -540 -120 -300 -230 Q 0 -320 300 -230 Q 540 -120 520 230 Z" fill="url(#${id})" stroke="${LN}" stroke-width="5"/><path d="M -520 230 Q -540 -120 -300 -230 Q 0 -320 300 -230 Q 540 -120 520 230 Z" fill="url(#texRel)" opacity="0.08"/>
      <path d="M -130 230 V 0 A 130 130 0 0 1 130 0 V 230 Z" fill="#0c0806" stroke="${LN}" stroke-width="5"/>${L > 0 ? luz(0, 60, 220 * L, "#fff1c4", 0.75 * L) : ""}
      <g transform="translate(${n1(px)} 90) rotate(${n1(rot)})"><circle r="150" fill="#9a8a72" stroke="${LN}" stroke-width="5"/><circle r="150" fill="url(#texRel)" opacity="0.1"/><circle r="110" fill="none" stroke="#7a6a54" stroke-width="6"/><path d="M -60 -40 l 40 20" stroke="#6a5a46" stroke-width="5"/></g>`;
  },
  pan(o) { // la torta cocida sobre unas brasas y la vasija de agua (Elías): t
    const t = o.t || 0, LN = TINTA_R, id = uid("pn"), br = Array.from({ length: 9 }, (_, i) => `<ellipse cx="${-150 + i * 30}" cy="${70 + (i % 2) * 8}" rx="22" ry="12" fill="${i % 3 ? "#ff7a1c" : "#ffb03a"}" opacity="${n1(0.75 + 0.25 * Math.sin(t * 4 + i))}"/>`).join("");
    return `<defs>${lin(id, [[0, "#9ac0d8"], [1, "#4a6a8a"]])}</defs>${luz(-30, 60, 160, "#ff8a2a", 0.45)}<ellipse cx="-30" cy="80" rx="150" ry="30" fill="#2a1a10"/>${br}
      <ellipse cx="-30" cy="40" rx="110" ry="40" fill="#d89a52" stroke="${LN}" stroke-width="4"/><ellipse cx="-40" cy="30" rx="70" ry="18" fill="#eab874" opacity="0.8"/>
      <path d="M 150 100 Q 120 40 150 -10 L 150 -40 L 210 -40 L 210 -10 Q 240 40 210 100 Z" fill="#b8643a" stroke="${LN}" stroke-width="4"/><ellipse cx="180" cy="-40" rx="30" ry="8" fill="url(#${id})" stroke="${LN}" stroke-width="3"/>`;
  },
  cama(o) { // una cama sencilla de frente (≈ 720 de ancho), con su almohada y su manta: color
    const LN = TINTA_R, c = o.color ?? "#4a5a8a";
    return `<defs>${TEXTURA}</defs><ellipse cx="0" cy="150" rx="380" ry="20" fill="#000" opacity="0.3" style="filter:blur(8px)"/><rect x="-360" y="-160" width="40" height="310" fill="#5a3a22" stroke="${LN}" stroke-width="4"/><rect x="320" y="-80" width="40" height="230" fill="#5a3a22" stroke="${LN}" stroke-width="4"/>
      <rect x="-330" y="10" width="660" height="80" rx="16" fill="#ece4d4" stroke="${LN}" stroke-width="4"/><ellipse cx="-230" cy="0" rx="90" ry="36" fill="#f6f0e2" stroke="${LN}" stroke-width="4"/>
      <path d="M -130 6 Q 100 -10 330 10 L 330 100 L -130 100 Z" fill="${c}" stroke="${LN}" stroke-width="4"/><path d="M -130 6 Q 100 -10 330 10 L 330 100 L -130 100 Z" fill="url(#texRel)" opacity="0.15"/>`;
  },
  camilla(o) { // la cama de terapia intensiva con la paciente acostada (≈ 900 de ancho, base en y 160): despierta 0-1 (se anima: abre
    // los ojos), vendaje (false: sin la cabeza vendada), tubo (el tubo de oxígeno), pelo (color), manta (color), t
    const LN = TINTA_R, d = lim(o.despierta ?? 0), t = o.t || 0, id = uid("cm"), pelo = o.pelo ?? "#2a1810", manta = o.manta ?? "#7aa0b8", resp = 1 + 0.02 * Math.sin(t * 1.6);
    const ojos = d > 0.5 ? `<circle cx="-262" cy="-58" r="6" fill="${LN}"/><circle cx="-228" cy="-60" r="6" fill="${LN}"/>` : `<path d="M -272 -58 q 9 7 18 0 M -238 -60 q 9 7 18 0" stroke="${LN}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    return `<defs>${lin(id, [[0, "#e8eef0"], [1, "#a8b4b8"]])}${TEXTURA}</defs><ellipse cx="0" cy="168" rx="470" ry="22" fill="#000" opacity="0.35" style="filter:blur(10px)"/>
      ${[-400, 400].map((x) => `<rect x="${x - 8}" y="40" width="16" height="120" fill="#8a969a" stroke="${LN}" stroke-width="3"/><circle cx="${x}" cy="160" r="14" fill="#3a3a3a"/>`).join("")}
      <rect x="-440" y="20" width="880" height="56" rx="10" fill="url(#${id})" stroke="${LN}" stroke-width="4"/>
      <path d="M -440 20 V -120 Q -440 -150 -410 -150 H -390 V 20" fill="#c8d2d6" stroke="${LN}" stroke-width="4"/>
      <rect x="-420" y="-20" width="840" height="44" rx="14" fill="#f4f1ea" stroke="${LN}" stroke-width="4"/>
      <ellipse cx="-250" cy="-40" rx="110" ry="44" fill="#fbf8f2" stroke="${LN}" stroke-width="4"/>
      <path d="M -340 -40 Q -330 -110 -244 -112 Q -160 -110 -168 -50 Q -200 -20 -260 -22 Q -330 -20 -340 -40 Z" fill="${pelo}" stroke="${LN}" stroke-width="3"/>
      <ellipse cx="-246" cy="-52" rx="44" ry="50" fill="${PIEL[0]}" stroke="${LN}" stroke-width="4"/>${ojos}
      <circle cx="-272" cy="-36" r="9" fill="#e8806e" opacity="0.35"/><circle cx="-218" cy="-38" r="9" fill="#e8806e" opacity="0.35"/><path d="M -252 -22 q 8 4 16 0" stroke="${LN}" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${o.vendaje === false ? "" : `<path d="M -292 -78 Q -246 -112 -200 -80 L -198 -66 Q -246 -96 -294 -62 Z" fill="#fbfbf8" stroke="${LN}" stroke-width="3"/><path d="M -290 -70 Q -246 -100 -200 -72" stroke="#d8d4cc" stroke-width="3" fill="none"/>`}
      ${o.tubo ? `<path d="M -258 -30 Q -300 -10 -330 30 Q -360 70 -420 60" stroke="#e8f4f8" stroke-width="8" fill="none" opacity="0.9"/><path d="M -264 -32 h 28" stroke="#bfe0ea" stroke-width="7" stroke-linecap="round"/>` : ""}
      <g transform="translate(0 18) scale(1 ${n1(resp)}) translate(0 -28)"><path d="M -200 0 Q -170 -70 -60 -64 Q 140 -60 400 -40 L 410 28 L -200 28 Z" fill="${manta}" stroke="${LN}" stroke-width="4"/><path d="M -200 0 Q -170 -70 -60 -64 Q 140 -60 400 -40 L 410 28 L -200 28 Z" fill="url(#texRel)" opacity="0.15"/>
      <path d="M -180 -40 Q -100 -90 -20 -60" stroke="#fbf8f2" stroke-width="22" fill="none" stroke-linecap="round"/></g>
      ${d > 0 ? luz(-246, -60, 160, "#fff1c4", 0.35 * d) : ""}`;
  },
  signos(o) { // el monitor de signos vitales en su brazo (≈ 330 × 230 y el brazo hacia abajo): ritmo (latidos por minuto), plano 0-1, color, t
    const t = o.t || 0, bpm = o.ritmo ?? 72, c = o.color ?? "#5aff9a", w = 300, h = 200, per = 60 / bpm, LN = "#0a0e10";
    const pts = []; for (let i = 0; i <= 120; i++) { const x = -w / 2 + 20 + (i / 120) * (w - 40), ts = t - (1 - i / 120) * per * 2.5, u = (((ts % per) + per) % per) / per;
      const pico = u > 0.42 && u < 0.46 ? -60 : u > 0.46 && u < 0.5 ? 30 : u > 0.6 && u < 0.7 ? -10 * Math.sin(((u - 0.6) * Math.PI) / 0.1) : 0; pts.push(`${n1(x)} ${n1(-10 + pico * (1 - lim(o.plano ?? 0)))}`); }
    return `<rect x="-14" y="${h / 2}" width="28" height="200" fill="#5a6468"/><rect x="${-w / 2 - 14}" y="${-h / 2 - 14}" width="${w + 28}" height="${h + 28}" rx="18" fill="#3a4448" stroke="${LN}" stroke-width="4"/>
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8" fill="#061012"/>${luz(0, 0, 170, c, 0.18)}
      <polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="12" opacity="0.25" style="filter:blur(4px)"/>
      <text x="${w / 2 - 22}" y="${-h / 2 + 40}" text-anchor="end" font-family="Poppins" font-weight="700" font-size="34" fill="${c}">${Math.round(bpm)}</text>
      <path d="M ${-w / 2 + 20} ${h / 2 - 36} h ${w * 0.5}" stroke="#5ac8ff" stroke-width="3" opacity="0.7"/><text x="${w / 2 - 22}" y="${h / 2 - 22}" text-anchor="end" font-family="Poppins" font-weight="700" font-size="24" fill="#5ac8ff">98%</text>`;
  },
  telefono(o) { // el celular (≈ 300 × 600): suena 0-1 (vibra y se enciende), texto (quién llama, líneas con |), t
    const t = o.t || 0, s = lim(o.suena ?? 1), LN = TINTA_R, vib = s * Math.sin(t * 60) * 4, lineas = String(o.texto ?? "Hospital").split("|");
    return `<g transform="translate(${n1(vib)} 0) rotate(${n1(vib * 0.4)})">${luz(0, 0, 320, "#bfe4ff", 0.3 * s)}
      <rect x="-150" y="-300" width="300" height="600" rx="44" fill="#1a1c22" stroke="${LN}" stroke-width="6"/><rect x="-132" y="-276" width="264" height="552" rx="30" fill="${s > 0 ? "#1d3a5a" : "#0c0e12"}"/>
      ${s > 0 ? `<rect x="-132" y="-276" width="264" height="552" rx="30" fill="#5aa0ff" opacity="${n1(0.25 + 0.1 * Math.sin(t * 6))}"/>
      <circle cx="0" cy="-120" r="56" fill="#e8eef6" opacity="0.9"/><path d="M -26 -120 h 52 M 0 -146 v 52" stroke="#c83a3a" stroke-width="14" stroke-linecap="round"/>
      ${lineas.map((l, i) => `<text x="0" y="${-20 + i * 44}" text-anchor="middle" font-family="Poppins" font-weight="${i ? 500 : 700}" font-size="${i ? 26 : 34}" fill="#fff">${esc(l)}</text>`).join("")}
      <circle cx="-70" cy="190" r="40" fill="#e04848"/><circle cx="70" cy="190" r="40" fill="#3ac860"/><path d="M 52 196 q 18 -26 36 0" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M -88 196 q 18 -16 36 0" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>` : ""}</g>
      ${s > 0 ? [1, 2].map((k) => `<path d="M ${170 + k * 26} -60 q 20 60 0 120 M ${-170 - k * 26} -60 q -20 60 0 120" stroke="#cfe6ff" stroke-width="6" fill="none" stroke-linecap="round" opacity="${n1(s * (0.5 + 0.5 * Math.sin(t * 12 - k)))}"/>`).join("") : ""}`;
  },
  bicicleta(o) { // la bicicleta de lado (≈ 620 de ancho, ruedas en y 0): gira (vueltas por segundo), color, t
    const t = o.t || 0, a = t * 360 * (o.gira ?? 0), c = o.color ?? "#3a8ac8", LN = TINTA_R;
    const rueda = (x) => `<g transform="translate(${x} 0)"><circle r="120" fill="none" stroke="${LN}" stroke-width="14"/><circle r="112" fill="none" stroke="#6a6a6a" stroke-width="4"/>
      <g transform="rotate(${n1(a)})">${Array.from({ length: 12 }, (_, i) => `<path d="M 0 0 L ${n1(Math.cos((i * Math.PI) / 6) * 110)} ${n1(Math.sin((i * Math.PI) / 6) * 110)}" stroke="#9aa0a4" stroke-width="2"/>`).join("")}</g><circle r="12" fill="#5a5a5a"/></g>`;
    return `<ellipse cx="0" cy="124" rx="320" ry="12" fill="#000" opacity="0.3" style="filter:blur(6px)"/>${rueda(-200)}${rueda(200)}
      <path d="M -200 0 L -60 0 L 40 -150 L -100 -150 Z M -60 0 L -110 -180 M 200 0 L 150 -200 L 40 -150" stroke="${c}" stroke-width="16" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M -150 -190 h 80" stroke="#2a2a2a" stroke-width="22" stroke-linecap="round"/><path d="M 150 -200 L 130 -240 h 60" stroke="#2a2a2a" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="-60" cy="0" r="24" fill="none" stroke="#5a5a5a" stroke-width="6"/>`;
  },
  escaner(o) { // la tomografía de la cabeza en su caja de luz (≈ 760 × 560): mancha 0-1 (se anima: la hemorragia), marca (círculo rojo), t
    const m = lim(o.mancha ?? 1), id = uid("es"), t = o.t || 0;
    const pliegues = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, r1 = 150; return `<path d="M ${n1(Math.cos(a) * r1 * 0.4)} ${n1(Math.sin(a) * r1 * 0.5)} Q ${n1(Math.cos(a + 0.2) * r1 * 0.8)} ${n1(Math.sin(a + 0.2) * r1)} ${n1(Math.cos(a) * r1)} ${n1(Math.sin(a) * r1 * 1.22)}" stroke="#5a6470" stroke-width="5" fill="none" opacity="0.6"/>`; }).join("");
    return `<defs>${rad(id, [[0, "#8a949e"], [1, "#4a525c"]])}</defs>${luz(0, 0, 420, "#bfe4ff", 0.22)}
      <rect x="-380" y="-280" width="760" height="560" rx="22" fill="#20262c"/><rect x="-356" y="-256" width="712" height="512" rx="10" fill="#05080c"/>${luz(0, 0, 300, "#8ab0d0", 0.12)}
      <ellipse cx="0" cy="0" rx="200" ry="236" fill="#e8eef2"/><ellipse cx="0" cy="0" rx="178" ry="214" fill="url(#${id})"/>${pliegues}<path d="M 0 -214 V 214" stroke="#2a3038" stroke-width="5"/>
      ${m > 0 ? `<ellipse cx="80" cy="-50" rx="${n1(70 * (0.4 + 0.6 * m))}" ry="${n1(56 * (0.4 + 0.6 * m))}" fill="#fbfbff" opacity="${n1(m)}"/>${luz(80, -50, 90, "#ffffff", 0.4 * m)}` : ""}
      ${o.marca ? `<circle cx="80" cy="-50" r="${n1(110 + 6 * Math.sin(t * 4))}" fill="none" stroke="#ff4a4a" stroke-width="7" opacity="0.9"/>` : ""}
      <text x="-330" y="-218" font-family="Poppins" font-weight="700" font-size="26" fill="#8ab0d0">TAC</text>`;
  },
  sepulcro(o) { // la tumba en su capilla (≈ 980 de ancho, base en y 200): sepulcro de piedra con frente de vidrio que brilla por dentro
    // (sin dibujar a nadie), flores, velas y cartas al pie. luz 0-1, cartas (n), t
    const LN = TINTA_R, L = lim(o.luz ?? 0.8), id = uid("sp"), t = o.t || 0, nc = o.cartas ?? 5, r = azar(9);
    const cartas = Array.from({ length: nc }, (_, i) => { const x = -380 + i * (760 / Math.max(1, nc - 1)) + (r() - 0.5) * 40, rot = (r() - 0.5) * 30;
      return `<g transform="translate(${n1(x)} 214) rotate(${n1(rot)})"><rect x="-40" y="-28" width="80" height="56" fill="#f6efdc" stroke="${LN}" stroke-width="3"/><path d="M -40 -28 L 0 4 L 40 -28" fill="none" stroke="#b8a888" stroke-width="3"/></g>`; }).join("");
    const flores = (x) => `<rect x="${x - 34}" y="70" width="68" height="110" rx="10" fill="#d8d0c0" stroke="${LN}" stroke-width="3"/>${Array.from({ length: 7 }, (_, i) => `<circle cx="${n1(x - 40 + r() * 80)}" cy="${n1(20 + r() * 60)}" r="${n1(16 + r() * 8)}" fill="${["#f2f0ea", "#e8c84a", "#e86a6a", "#f6d6e0"][i % 4]}" stroke="${LN}" stroke-width="2"/>`).join("")}<path d="M ${x - 30} 70 q 10 -30 30 -40 M ${x + 30} 70 q -10 -30 -30 -40" stroke="#4a8a3a" stroke-width="5" fill="none"/>`;
    const vela = (x, f) => { const fl = 1 + 0.1 * Math.sin(t * 12 + f); return `<rect x="${x - 12}" y="120" width="24" height="70" rx="4" fill="#fbf6ea"/>${luz(x, 100, 60, "#ffb24a", 0.5)}<path transform="translate(${x} 118) scale(${n1(fl)})" d="M 0 -34 Q 10 -14 7 -4 Q 0 4 -7 -4 Q -10 -14 0 -34 Z" fill="#ffd27a"/>`; };
    return `<defs>${lin(id, [[0, "#ece2d0"], [1, "#b4a68e"]])}${lin(id + "v", [[0, "#ffe6b0"], [1, "#c8904a"]])}${TEXTURA}</defs><ellipse cx="0" cy="210" rx="520" ry="26" fill="#000" opacity="0.35" style="filter:blur(10px)"/>
      ${luz(0, -60, 520 * L, "#ffcf7a", 0.45 * L)}
      <path d="M -360 200 V -200 A 360 200 0 0 1 360 -200 V 200 Z" fill="#3a2c22" opacity="0.65"/>
      <rect x="-420" y="-40" width="840" height="240" rx="8" fill="url(#${id})" stroke="${LN}" stroke-width="5"/><rect x="-420" y="-40" width="840" height="240" fill="url(#texRel)" opacity="0.12"/>
      <rect x="-460" y="-70" width="920" height="40" rx="6" fill="#d8ccb6" stroke="${LN}" stroke-width="5"/>
      <rect x="-340" y="-10" width="680" height="150" rx="6" fill="url(#${id}v)" opacity="${n1(0.5 + 0.5 * L)}" stroke="#a8884a" stroke-width="6"/>${luz(0, 60, 300, "#fff1c4", 0.55 * L)}
      <path d="M -300 0 L -220 130 M -120 0 L -40 130 M 80 0 L 160 130" stroke="#fff" stroke-width="10" opacity="0.25"/>
      <path d="M 0 -150 v -100 M -40 -210 h 80" stroke="#e8c25a" stroke-width="14" stroke-linecap="round"/>${luz(0, -200, 90, "#ffd36a", 0.4)}
      ${flores(-480)}${flores(480)}${vela(-300, 1)}${vela(-240, 2)}${vela(260, 3)}${vela(320, 4)}${cartas}`;
  },
  computadora(o) { // una computadora de escritorio de los años 2000 (≈ 480 × 440): la pantalla encendida con una página y su cruz, t
    const LN = TINTA_R, t = o.t || 0, id = uid("pc");
    return `<defs>${lin(id, [[0, "#e8e4da"], [1, "#b8b2a4"]])}</defs>${luz(0, -60, 300, "#9ad0ff", 0.3)}
      <rect x="-210" y="-230" width="420" height="320" rx="20" fill="url(#${id})" stroke="${LN}" stroke-width="5"/><rect x="-180" y="-200" width="360" height="250" rx="8" fill="#1a3a6a"/>
      <rect x="-170" y="-190" width="340" height="30" fill="#2a5aa0"/><rect x="-150" y="-140" width="140" height="160" rx="6" fill="#f6efdc"/><path d="M -80 -110 v 90 M -110 -80 h 60" stroke="#e8b84a" stroke-width="10" stroke-linecap="round"/>${luz(-80, -70, 70, "#ffd36a", 0.4)}
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="10" y="${-140 + i * 30}" width="${n1(150 - (i % 2) * 40)}" height="12" rx="6" fill="#bcd4f0" opacity="0.8"/>`).join("")}
      <rect x="${n1(10 + ((t * 40) % 140))}" y="${-140 + 4 * 30 + 24}" width="10" height="20" fill="#fff" opacity="${Math.sin(t * 6) > 0 ? 1 : 0}"/>
      <rect x="-40" y="90" width="80" height="60" fill="#b8b2a4" stroke="${LN}" stroke-width="4"/><rect x="-240" y="150" width="480" height="60" rx="10" fill="#d8d2c4" stroke="${LN}" stroke-width="4"/>
      ${Array.from({ length: 24 }, (_, i) => `<rect x="${-224 + (i % 12) * 38}" y="${160 + Math.floor(i / 12) * 22}" width="30" height="16" rx="3" fill="#f2eee4"/>`).join("")}`;
  },
  iglesia(o) { // una iglesia de piedra con rosetón y campanario (≈ 540 de alto, base en y 0): luz 0-1 (puerta y rosetón encendidos), campanario
    const LN = TINTA_R, L = lim(o.luz ?? 0.6), id = uid("ig");
    return `<defs>${lin(id, [[0, "#f2e6cc"], [1, "#c8b08a"]])}${TEXTURA}</defs><ellipse cx="0" cy="6" rx="320" ry="18" fill="#000" opacity="0.3" style="filter:blur(8px)"/>
      ${o.campanario === false ? "" : `<rect x="150" y="-460" width="110" height="460" fill="url(#${id})" stroke="${LN}" stroke-width="4"/><path d="M 140 -460 L 205 -540 L 270 -460 Z" fill="#c8704a" stroke="${LN}" stroke-width="4"/><rect x="185" y="-420" width="40" height="64" rx="20" fill="#2a1e16"/>`}
      <path d="M -220 0 V -300 L 0 -420 L 220 -300 V 0 Z" fill="url(#${id})" stroke="${LN}" stroke-width="5"/><path d="M -220 0 V -300 L 0 -420 L 220 -300 V 0 Z" fill="url(#texRel)" opacity="0.12"/>
      <path d="M -236 -296 L 0 -434 L 236 -296" stroke="#e6d8bc" stroke-width="12" fill="none"/>
      <circle cx="0" cy="-270" r="62" fill="${L > 0 ? "#ffcf7a" : "#3a2a20"}" stroke="#8a6a4a" stroke-width="8"/>${Array.from({ length: 8 }, (_, i) => `<path d="M 0 -270 L ${n1(Math.cos((i * Math.PI) / 4) * 58)} ${n1(-270 + Math.sin((i * Math.PI) / 4) * 58)}" stroke="#8a6a4a" stroke-width="5"/>`).join("")}
      <path d="M -60 0 V -110 A 60 60 0 0 1 60 -110 V 0 Z" fill="${L > 0 ? "#ffcf7a" : "#2a1e16"}" stroke="#8a6a4a" stroke-width="6"/>
      ${L > 0 ? luz(0, -60, 160 * L, "#ffb860", 0.55 * L) + luz(0, -270, 110 * L, "#ffd890", 0.5 * L) : ""}
      ${[-150, 150].map((x) => `<path d="M ${x - 20} -150 V -220 A 20 20 0 0 1 ${x + 20} -220 V -150 Z" fill="${L > 0 ? "#e8b860" : "#2a1e16"}" opacity="0.9"/>`).join("")}`;
  },
  aureola(o) { // el halo dorado: radio
    const R = o.radio ?? 90;
    return `${luz(0, 0, R * 1.3, "#ffd36a", 0.5)}<circle r="${R}" fill="none" stroke="#ffe08a" stroke-width="${n1(R * 0.12)}"/><circle r="${R}" fill="none" stroke="#fff6d0" stroke-width="${n1(R * 0.04)}"/>`;
  },
};

// el tapiz rojo del balcón, con borde dorado y su emblema
function tapiz(cx, y, w, h, emblema = "llaves") {
  // el fleco de abajo: dientes de derecha a izquierda, para cerrar la forma
  const n = Math.max(2, Math.round(w / 40)), paso = w / n, id = uid("tz");
  const fl = Array.from({ length: n }, (_, i) => { const x = cx + w / 2 - i * paso; return `L ${n1(x - paso / 2)} ${n1(y + h + 16)} L ${n1(x - paso)} ${n1(y + h)}`; }).join(" ");
  const em = emblema === "ninguno" ? "" : emblema === "cruz" ? `<path d="M ${cx} ${n1(y + h * 0.3)} v ${n1(h * 0.4)} M ${n1(cx - h * 0.12)} ${n1(y + h * 0.42)} h ${n1(h * 0.24)}" stroke="#f2c14e" stroke-width="${n1(h * 0.05)}" stroke-linecap="round"/>`
    : `<g transform="translate(${cx} ${n1(y + h * 0.5)}) scale(${n1(h / 300)})" stroke="#f2c14e" stroke-width="12" fill="none" stroke-linecap="round"><path d="M -60 -60 L 60 60 M 60 -60 L -60 60"/><circle cx="-70" cy="-70" r="18"/><circle cx="70" cy="-70" r="18"/><path d="M 40 60 h 30 M 50 40 h 20 M -40 60 h -30 M -50 40 h -20"/></g>`;
  return `<defs>${rad(id, [[0, "#ff5a4a"], [0.7, "#d42a24"], [1, "#9a1414"]], 0.5, 0.4, 0.7)}</defs>
    <path d="M ${n1(cx - w / 2)} ${n1(y)} H ${n1(cx + w / 2)} V ${n1(y + h)} ${fl} Z" fill="url(#${id})"/>
    <rect x="${n1(cx - w / 2 + w * 0.05)}" y="${n1(y + h * 0.06)}" width="${n1(w * 0.9)}" height="${n1(h * 0.86)}" fill="none" stroke="#f2c14e" stroke-width="${n1(Math.max(3, w * 0.012))}"/>${em}`;
}

export const PARAMETROS_RELATO = {
  globo: "texto, tamano, halo (color), cola izq|der|ninguna, fuerza", globos: "textos [..], progreso 0-1 (se anima), ancho, alto, tamano, desde [x, y], halo",
  dato: "valor (se anima), unidad, decimales, texto, tamano", multitud: "GRANDE (y 0 = fila del fondo): ancho, alto, filas, densidad, luces 0-1, brazos 0-1, banderas",
  fachada: "GRANDE (y 0 = base): ancho, alto, cupula, columnas, luz 0-1, emblema llaves|cruz|ninguno, figura (vestuario), brazos 0-1",
  balcon: "luz 0-1, emblema, figura (vestuario), brazos 0-1 (≈ 1040 × 1200)", figura: "vestuario medico|enfermera|joven|monje|monja|religiosa|nina|papa|reina|rey|campesino|mujer|soldado|nino|angel|virgen|jesus|silueta, cara serena|atenta|preocupada|llora|feliz|sorprendida, pose quieta|senala|reza|carga (con bebé)|abraza|esconde (brazos cruzados)|bendice, brazos 0-1, barba no|oscura|blanca|castaña|gris, color (túnica), pelo, capucha (false: sin ella), corona, brillo 0-1 (luz cálida en el pecho), aureola, corte",
  bebe: "cara duerme|llora|sonrie (primerísimo primer plano, ≈ 600 de alto)",
  oveja: "mira izquierda|derecha", encina: "semilla (≈ 520 de alto, apoyada en y 260)", alma: "tono negra|bronceada (arde desde dentro)",
  letrero: "texto (líneas con |), brillo 0-1", convento: "(≈ 360 de alto)", suscribir: "canal, pulsa 0-1 (se anima: el cursor llega y pulsa; la campana suena)",
  avion: "colores [..], rumbo izquierda|derecha, estela", vela: "alto, brillo 0-1", resplandor: "radio, rayos, color, velocidad",
  documento: "titulo, lineas [..], progreso 0-1 (se anima), trazo cruz|ninguno, pie, ancho, alto", mapa: "puntos [[x, y]..] (-1 a 1), progreso 0-1 (se anima), rutas, etiqueta, ancho, alto, semilla",
  senalar: "manga (color); la punta del dedo en (0, 0), usar rot para orientarla", cruz: "material madera|oro, brillo 0-1", aureola: "radio",
  barca: "≈ 950 de ancho: balanceo (grados), gente [colores], dormido (Jesús en la popa), miedo, vela false", olas: "primer plano: ancho, alto, fuerza 0-1",
  lluvia: "ancho, alto, fuerza 0-1",
  camilla: "la cama de terapia intensiva con la paciente (≈ 900 de ancho, base en y 160): despierta 0-1 (se anima), vendaje, tubo, pelo, manta",
  signos: "el monitor de signos vitales (≈ 330 × 230 y su brazo): ritmo, plano 0-1, color", telefono: "el celular (≈ 300 × 600): suena 0-1 (se anima), texto (líneas con |)",
  bicicleta: "de lado (≈ 620 de ancho, ruedas en y 0): gira (vueltas/s), color", escaner: "la tomografía en su caja de luz (≈ 760 × 560): mancha 0-1 (se anima), marca",
  sepulcro: "la tumba con frente de vidrio que brilla, flores, velas y cartas (≈ 980 de ancho, base en y 200): luz 0-1, cartas (n)",
  computadora: "de escritorio, pantalla encendida (≈ 480 × 440)", iglesia: "de piedra con rosetón y campanario (≈ 540 de alto, base en y 0): luz 0-1, campanario", tumba: "abierta 0-1 (se anima: la piedra rueda), luz 0-1", pan: "la torta sobre brasas y la vasija", cama: "color (de la manta)",
};

// ================================================================== ACABADO Y SUBTÍTULOS
// El acabado: viñeta suave y un grano muy fino (sin la tinta del 2D clásico).
export const acabadoRelato = () => `<defs>${rad("vinR", [[0.55, "#000", 0], [1, "#000", 0.55]], 0.5, 0.5, 0.75)}</defs><rect width="${ANCHO}" height="${ALTO}" fill="url(#vinR)"/><rect width="${ANCHO}" height="${ALTO}" filter="url(#grano)" opacity="0.35"/>`;

// Grupos cortos de palabras (como en los subtítulos ASS), cortando mejor tras una coma o un punto.
function grupos(palabras, max, maxLetras) {
  const gs = []; let g = [];
  for (const w of palabras) {
    const largo = g.map((x) => x.texto).join(" ").length + w.texto.length;
    if (g.length && (g.length >= max || largo > maxLetras)) { gs.push(g); g = []; }
    g.push(w);
    if (/[,.;:?!]$/.test(w.texto) && g.length >= 2) { gs.push(g); g = []; }
  }
  if (g.length) gs.push(g);
  return gs;
}

// El contexto del relato para un proyecto: sus subtítulos (dibujados dentro del cuadro, como en tus referencias) y
// su acabado. capa(t) → SVG de lo que va encima de la escena en el segundo t.
export function prepararRelato(p, tiempos, { subtitulos = true } = {}) {
  const H = horizontal(), lista = [];
  for (const f of tiempos.frases) {
    const clave = sinTildes(f.clave || "");
    for (const g of grupos(f.palabras, H ? 7 : 5, H ? 40 : 24)) lista.push({ t0: g[0].inicio - 0.08, fin: g.at(-1).fin, palabras: g.map((w) => ({ ...w, clave: clave && sinTildes(w.texto) === clave })) });
  }
  lista.forEach((g, i) => { g.t1 = i < lista.length - 1 ? Math.min(lista[i + 1].t0, g.fin + 0.6) : g.fin + 0.8; });
  const tam = H ? 54 : 62, y = H ? ALTO - 230 : ALTO * 0.15, w = ANCHO - (H ? 360 : 140);
  const capa = (t) => {
    if (!subtitulos || p.subtitulos === false) return "";
    const g = lista.find((x) => t >= x.t0 && t < x.t1); if (!g) return "";
    const op = Math.min(1, (t - g.t0) / 0.12, (g.t1 - t) / 0.12);
    let actual = -1; g.palabras.forEach((w, i) => { if (t >= w.inicio - 0.03) actual = i; });
    const spans = g.palabras.map((w, i) => {
      // las que faltan no se ven pero guardan su sitio; la que suena, blanca; las dichas, grises
      const yo = i === actual, color = i > actual ? "transparent" : yo ? "#ffffff" : "rgba(228,228,238,.66)", peso = yo ? 800 : 700;
      const txt = esc(w.texto);
      if (!w.clave) return `<span style="color:${color};font-weight:${peso};${i > actual ? "text-shadow:none" : ""}">${txt}</span>`;
      const asa = (pos) => `<span style="position:absolute;${pos};width:${tam * 0.2}px;height:${tam * 0.2}px;border-radius:50%;background:#fff;border:3px solid #3d7bff"></span>`;
      if (i > actual) return `<span style="visibility:hidden;font-weight:800">${txt}</span>`;
      return `<span style="position:relative;display:inline-block;padding:0 ${tam * 0.14}px;margin:0 ${tam * 0.04}px;border:3px solid #3d7bff;border-radius:${tam * 0.12}px;background:rgba(18,28,70,.55);color:#fff;font-weight:800;line-height:1.1">${txt}${asa(`left:${-tam * 0.12}px;top:${-tam * 0.12}px`)}${asa(`right:${-tam * 0.12}px;bottom:${-tam * 0.12}px`)}</span>`;
    }).join(" ");
    return html((ANCHO - w) / 2, y - tam * 1.4, w, tam * 2.8, `<div style="display:flex;align-items:${H ? "flex-end" : "flex-start"};justify-content:center;width:100%;height:100%;opacity:${op.toFixed(2)}"><div style="text-align:center;font:700 ${tam}px/1.3 Poppins;padding:${tam * 0.2}px ${tam * 0.8}px;border-radius:${tam}px;background:radial-gradient(ellipse at center,rgba(0,0,0,.5),rgba(0,0,0,0) 74%);text-shadow:0 2px 14px rgba(0,0,0,.75),0 0 3px rgba(0,0,0,.6)">${spans}</div></div>`);
  };
  return { capa, acabado: acabadoRelato };
}
