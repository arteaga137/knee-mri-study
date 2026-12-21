// La vista «Hoy» de la app «Rodilla: de la lesión a la vuelta», en un widget: el día, los anillos del injerto,
// el menisco y la inflamación, el mensaje del día, el próximo hito y el resto de la rodilla.
// El día de la operación no está en el código: se elige con los botones y queda en ctx.state.op.
// Datos, textos y colores copiados de la app (HEAL_T, HOY_NOTE, hoyInfl, HEAL_COL). Orientativo.
const COL = { inf: "#D9505F", pro: "#E8A53F", rem: "#5FB8E0", mat: "#62B884" };
const WORD = { inf: "Inflamación", pro: "Reparación", rem: "Remodelación", mat: "Madurez" };
const TRACKS = [   // [nombre, [día de inicio, tipo, qué pasa]...], en el orden de la app
  ["Toda la rodilla", [0, "inf", "Inflamación aguda"], [4, "inf", "Limpieza"], [21, "pro", "La inflamación se apaga"], [90, "rem", "Recuperación"], [365, "mat", "En calma"]],
  ["Piel e incisiones", [0, "inf", "Se sella"], [3, "pro", "Tejido nuevo"], [21, "rem", "La cicatriz gana fuerza"], [180, "mat", "Cicatriz madura"]],
  ["Injerto del LCA", [0, "inf", "Recién colocado"], [10, "inf", "Llegan las primeras células"], [28, "pro", "Proliferación: llegan los vasos"], [84, "rem", "Ligamentización"], [365, "mat", "Maduración"]],
  ["Túneles: injerto y hueso", [0, "inf", "Solo fijación mecánica"], [21, "pro", "El hueso crece hacia el injerto"], [56, "pro", "Incorporación"], [84, "rem", "Remodelación del túnel"], [365, "mat", "Unión madura"]],
  ["Menisco cosido", [0, "inf", "Coágulo en la grieta"], [5, "pro", "Llegan vasos desde el borde"], [28, "pro", "Una cicatriz puentea la rotura"], [84, "rem", "La cicatriz madura"], [365, "mat", "Estable"]],
  ["Tendones donantes", [0, "inf", "Hueco y hematoma"], [14, "pro", "El trayecto se rellena"], [90, "rem", "Neotendón"], [365, "mat", "Adaptado"]],
  ["Hueso contusionado", [0, "inf", "Edema óseo"], [60, "rem", "Se reabsorbe"], [365, "mat", "Casi siempre resuelto"]],
];
const NOTE = [   // [desde el día, titular, frase]: el mensaje del día según la etapa del injerto
  [0, "Primeros días: bajar la hinchazón", "Lo importante ahora es bajar la hinchazón y recuperar la extensión, como te indique tu fisio."],
  [10, "El injerto se llena de células nuevas", "Todavía depende de su fijación: sigue el ritmo de ejercicios que te marque tu fisio."],
  [28, "Tu injerto está en su fase más débil", "Los giros y los saltos vuelven solo cuando lo diga tu fisio, aunque la rodilla ya se sienta bien."],
  [84, "El injerto se convierte en ligamento", "La carga progresiva le ayuda a ordenar sus fibras y ganar fuerza."],
  [365, "Tu injerto ya es un ligamento maduro", "Sigue ganando fuerza con el ejercicio."],
];
const MAX = 730, GRAFT = 2, MENISCUS = 4;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY)).replace(".", "");
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Colores de la app: fondo, tinta, gris, la pista de los anillos
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const INK = "#E4E9EE", GRAY = "#A6B2BD", GROUND = "#0D1217", TRACK = "#25303B", LOCALE = "es-ES";
const { t, second, main, quiet, round, hero, root: base } = system({ ground: P(GROUND, GROUND), well: P("#161E26", "#161E26"), ink: P(INK, INK), gray: P(GRAY, GRAY), accent: P(COL.pro, COL.pro), muted: P(GRAY, GRAY) });
const gap = (min = 0) => Spacer({ minLength: min });
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const HX = d => Math.log1p(clamp(d, 0, MAX)) / Math.log1p(MAX);   // la escala comprimida de la app: los primeros días ocupan más
const smooth = x => x * x * (3 - 2 * x);
const swelling = d => (0.3 + 0.7 * smooth(clamp(d / 2.5, 0, 1))) * Math.exp(-Math.max(0, d - 3) / 45);   // la misma curva que la app
const phaseOf = (tr, d) => { let k = 0; tr.slice(1).forEach((p, i) => { if (p[0] <= d) k = i; }); return k; };
const when = d => d === 0 ? "día de la operación" : d < 7 ? "primera semana" : d < 14 ? "segunda semana" : d < 84 ? "semana " + Math.floor(d / 7) : d < MAX ? "mes " + Math.floor(d / 30.44) : (d / 365).toFixed(1).replace(".", ",") + " años";

// Todo lo que se dibuja sale de aquí: lo que pasa en la rodilla el día d
const at = (d, op) => {
  const dd = clamp(d, 0, MAX), tissue = i => { const tr = TRACKS[i], k = phaseOf(tr, dd), p = tr[k + 1]; return { k, n: tr.length - 1, type: p[1], what: p[2], frac: HX(dd), notches: tr.slice(2).map(q => HX(q[0])) }; };
  const v = swelling(dd), lvl = v > 0.66 ? 3 : v > 0.33 ? 2 : v > 0.08 ? 1 : 0;
  let note = NOTE[0]; NOTE.forEach(n => { if (n[0] <= dd) note = n; });
  let next = null; TRACKS.forEach(tr => tr.slice(1).forEach(p => { if (p[0] > dd && (!next || p[0] < next.at)) next = { at: p[0], name: tr[0].split(":")[0] + ": " + p[2].toLowerCase() }; }));
  return { d, dd, when: when(dd), date: sayDay(op + d, LOCALE, { day: "numeric", month: "short" }), graft: tissue(GRAFT), men: tissue(MENISCUS), note, next, op,
    infl: { v, lvl, word: ["Mínima", "Baja", "Moderada", "Alta"][lvl], col: [COL.mat, "#E8957F", "#E5674F", COL.inf][lvl], trend: dd > 3 && lvl > 0 ? "bajando" : dd <= 2 ? "subiendo" : "" } };
};
const info = ctx => {
  const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), setup = s.op == null || s.editing, draft = Math.min(s.draft ?? s.op ?? today - 42, today);
  return { today, setup, draft, now: at(today - (s.op ?? today), s.op ?? today), pre: at(today - draft, draft) };
};

// Un anillo como los de la app: pista, muescas donde empieza cada fase, lo recorrido en el color de la fase y el número en medio
const ring = (s, frac, col, notches, num, den, label) => { const w = Math.round(s / 9), arc = o => Circle({ padding: w / 2, rotation: -90, ...o });
  return ZStack({ width: s, height: s, privacy: true, label },
    arc({ stroke: TRACK, lineWidth: w }),
    arc({ trim: [0, Math.max(frac, 0.012)], stroke: col, lineWidth: w, lineCap: "round" }),
    ...notches.map(a => arc({ trim: [a - 0.008, a + 0.008], stroke: GROUND, lineWidth: w + 2 })),   // las muescas, encima: se ven también en lo recorrido
    HStack({ align: "baseline", spacing: 1 }, Text(String(num), { font: s >= 64 ? 28 : 20, weight: "bold", color: col, monospacedDigit: true }), s >= 50 ? Text("/" + den, { font: 13, color: GRAY }) : null));   // en anillos pequeños, solo el número
};
const rings = (v, s, big) => { const g = v.graft, m = v.men, i = v.infl, fit = big ? 0.75 : 0.6;
  const col = (r, name, status, extra) => VStack({ spacing: 4, maxWidth: "infinity" }, r, t(name, 13, "semibold", { color: GRAY, minScale: fit }),
    HStack({ spacing: 2 }, t(status, 13, "semibold", { color: extra?.color, minScale: fit, privacy: true }), extra?.icon ? Icon(extra.icon, { font: 13, weight: "bold", color: extra.color, label: extra.label }) : null));
  return HStack({ align: "top", spacing: 8, height: s + 44, maxWidth: "infinity" },
    col(ring(s, g.frac, COL[g.type], g.notches, g.k + 1, g.n, "Injerto: fase " + (g.k + 1) + " de " + g.n), "Injerto", WORD[g.type], { color: COL[g.type] }),
    col(ring(s, m.frac, COL[m.type], m.notches, m.k + 1, m.n, "Menisco: fase " + (m.k + 1) + " de " + m.n), "Menisco", WORD[m.type], { color: COL[m.type] }),
    col(ring(s, i.lvl / 3, i.col, [], i.lvl, 3, "Inflamación " + i.word.toLowerCase()), "Inflamación", i.word, { color: i.col, icon: big && i.trend ? (i.trend === "bajando" ? "arrow-down" : "arrow-up") : null, label: i.trend }));
};
// El mensaje del día, con la raya a la izquierda como en la app
const note = (v, lines) => HStack({ spacing: 12, height: lines ? 96 : 46, maxWidth: "infinity" }, Rectangle({ fill: TRACK, width: 3 }),
  VStack({ align: "leading", spacing: 4, ...LEFT, maxHeight: "infinity", frameAlign: "topLeading" }, t(v.note[1], 17, "semibold", { design: "serif", lineLimit: 2, privacy: true }),
    lines ? t(v.note[2], 13, "regular", { color: GRAY, lineLimit: 3, privacy: true }) : null));
// El próximo hito, en su caja
const nextBox = v => v.next ? HStack({ spacing: 12, height: 52, padding: { horizontal: 12 }, border: { color: TRACK, width: 1 }, cornerRadius: 14, maxWidth: "infinity" },
  VStack({ spacing: 0, width: 44 }, t(v.next.at - v.dd, 28, "bold", { design: "serif", monospacedDigit: true, privacy: true }), second(v.next.at - v.dd === 1 ? "día" : "días", 13)),
  VStack({ align: "leading", spacing: 2, ...LEFT }, second("Próximo hito · " + sayDay(v.op + v.next.at, LOCALE, { day: "numeric", month: "short" }), 13, { privacy: true }), t(v.next.name, 15, "semibold", { minScale: 0.8, privacy: true })))
  : HStack({ spacing: 12, height: 52, padding: { horizontal: 12 }, border: { color: TRACK, width: 1 }, cornerRadius: 14, maxWidth: "infinity" }, Icon("check", { font: 20, color: COL.mat }), t("Todas las fases principales completadas", 13, "semibold", { lineLimit: 2 }));
// El resto de la rodilla: una fila por tejido, con la barra de lo recorrido dentro de su fase
const restRow = (v, w) => tr => { const k = phaseOf(tr, v.dd), p = tr[k + 1], n = tr[k + 2], a = p[0], b = n ? n[0] : MAX, f = n ? clamp((HX(v.dd) - HX(a)) / (HX(b) - HX(a)), 0, 1) : 1, c = COL[p[1]];
  return VStack({ align: "leading", spacing: 3, height: 48, maxWidth: "infinity" },
    HStack({ spacing: 8 }, t(tr[0], 13, "semibold", LEFT), t(WORD[p[1]], 13, "regular", { color: c, fixedSize: true, privacy: true })),
    second(p[2], 13, { privacy: true }),
    ZStack({ align: "leading", maxWidth: "infinity", height: 4, privacy: true }, Capsule({ fill: TRACK, maxWidth: "infinity", height: 4 }), Capsule({ fill: c, width: Math.max(4, Math.round(w * f)), height: 4 }))); };
const rest = (v, w) => List({ id: "resto", spacing: 0 }, Header({ height: 28 }, t("El resto de tu rodilla", 13, "semibold", { color: GRAY, ...LEFT, minScale: 0.8 })),
  TRACKS.filter((_, i) => i !== GRAFT && i !== MENISCUS).map(restRow(v, w)));
const steppers = v => HStack({ spacing: 8 }, [[-7, "−1 sem"], [-1, "−1 día"], [1, "+1 día"], [7, "+1 sem"]].map(([by, label]) =>
  quiet(label, "shift", { by }, { font: 13, maxWidth: "infinity", padding: { horizontal: 4 }, hidden: v.draft + by > v.today })));

widget = {
  layout: 2,
  initialState: { op: null, draft: null, editing: false }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    shift(ctx, a) { const v = info(ctx); ctx.state.draft = Math.min(v.draft + (a?.by ?? -1), v.today); },
    save(ctx) { ctx.state.op = info(ctx).draft; ctx.state.draft = null; ctx.state.editing = false; },
    edit(ctx) { ctx.state.draft = ctx.state.op; ctx.state.editing = true; },
  },
  render(ctx) {
    const f = ctx.family, v = info(ctx), root = { ...base, align: "leading", spacing: 0 }, W = ctx.width - 48;
    if (v.setup) {   // elegir el día de la operación, viendo ya cómo estaría la rodilla con esa fecha
      const p = v.pre, date = (o, font = 34) => hero("Operación", sayDay(v.draft, LOCALE, o), font, { minScale: 0.75, privacy: true });
      const pre = HStack({ spacing: 6, height: 20 }, Circle({ fill: COL[p.graft.type], width: 8, height: 8 }), second("Hoy sería el día " + p.dd, f === "small" ? 13 : 15, { privacy: true, minScale: 0.85 }));
      if (f === "small") return VStack(root, date({ day: "numeric", month: "short" }, 28), pre, gap(4),
        HStack({ spacing: 8 }, quiet("−1", "shift", { by: -1 }, { font: 13, height: 34, maxWidth: "infinity", padding: { horizontal: 4 } }), quiet("+1", "shift", { by: 1 }, { font: 13, height: 34, maxWidth: "infinity", padding: { horizontal: 4 }, hidden: v.draft + 1 > v.today }),
          Button({ action: "save" }, Icon("check", { label: "Listo", font: 17, weight: "bold", color: GROUND, width: 34, height: 34, background: INK, clip: "circle" }))));
      const head = HStack({ align: "top", spacing: 8 }, date({ weekday: "short", day: "numeric", month: "short" }), gap(0), main("Listo", "save", {}, { margin: { trailing: -4 } }));
      if (f === "medium") return VStack(root, head, pre, gap(4), steppers(v));
      if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 0, ...FULL }, head, pre, gap(12), steppers(v), gap(0)),
        VStack({ align: "leading", spacing: 12, ...FULL }, rings(p, 64, true), note(p, false), nextBox(p), gap(0)));
      return VStack({ ...root, spacing: 10 }, head, pre, steppers(v), rings(p, f === "large" ? 56 : 72, true), f === "extraLarge" ? note(p, false) : null, f === "extraLarge" ? nextBox(p) : null, gap(0));
    }
    const n = v.now, edit = round("pencil-simple", "Cambiar fecha", "edit", {}, { frameAlign: "trailing" });
    const day = font => t("Día " + n.d, font, "bold", { design: "serif", contentTransition: "numericText", accentable: true, privacy: true });
    if (f === "small") return VStack(root, HStack({ spacing: 4, height: 32 }, second(n.when[0].toUpperCase() + n.when.slice(1), 13, { privacy: true, minScale: 0.8 }), gap(0), edit), t("Día " + n.d, 28, "bold", { design: "serif", minScale: 0.8, accentable: true, privacy: true }), gap(4),
      HStack({ spacing: 8 }, ring(44, n.graft.frac, COL[n.graft.type], n.graft.notches, n.graft.k + 1, n.graft.n, "Injerto: fase " + (n.graft.k + 1) + " de " + n.graft.n),
        VStack({ align: "leading", spacing: 2, ...LEFT }, t("Injerto", 13, "semibold", { color: GRAY }), t(WORD[n.graft.type], 13, "semibold", { color: COL[n.graft.type], minScale: 0.7, privacy: true }))));
    if (f === "medium") return HStack({ ...root, align: "top", spacing: 12 },
      VStack({ align: "leading", spacing: 2, width: 84, maxHeight: "infinity" }, day(20), second(n.when, 13, { privacy: true, lineLimit: 2 }), gap(0), edit),
      rings(n, 56, false));
    const top = HStack({ align: "top", spacing: 8, height: 58 }, VStack({ align: "leading", spacing: 0 }, day(34), second("Hoy · " + n.when + " · " + n.date, 13, { privacy: true })), gap(0), edit);
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 10, ...FULL }, top, rings(n, 64, true), note(n, false), nextBox(n), gap(0)),
      VStack({ align: "leading", spacing: 0, ...FULL }, rest(n, (ctx.width - 80) / 2)));
    if (f === "large") return VStack({ ...root, spacing: 10 }, top, rings(n, 64, true), note(n, false), nextBox(n), gap(0));
    return VStack({ ...root, spacing: 10 }, top, rings(n, 64, true), note(n, false), nextBox(n), rest(n, W));
  },
  lockScreen: {
    circular: ctx => { const v = info(ctx), g = v.now.graft; return v.setup ? VStack({ spacing: 0 }, Icon("calendar", { font: 20 }), Text("Fecha", { font: 13, lineLimit: 1, minScale: 0.6 }))
      : Gauge({ value: g.frac, min: 0, max: 1, valueLabel: (g.k + 1) + "/" + g.n, label: "Injerto", style: "circularCapacity", privacy: true }); },
    rectangular: ctx => { const v = info(ctx), n = v.now; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(v.setup ? "Mi rodilla" : "Día " + n.d + " · " + n.when, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8, privacy: true }),
      Text(v.setup ? "Confirma la fecha" : "Injerto: " + WORD[n.graft.type].toLowerCase(), { font: 15, lineLimit: 1, minScale: 0.8, privacy: true }),
      Text(v.setup ? "en el widget de inicio" : "Inflamación " + n.infl.word.toLowerCase(), { font: 15, lineLimit: 1, minScale: 0.8, color: "secondary", privacy: true })); },
    inline: ctx => { const v = info(ctx); return Text(v.setup ? "Rodilla: confirma fecha" : "Día " + v.now.d + " · " + WORD[v.now.graft.type], { privacy: true }); },
  },
  extraWide: ctx => widget.render(ctx),
};
