/** Dessins soignés, potager d'hiver et fonds : topinambour, potimarron, estragon, cerfeuil, fond de veau. */
import { canvas, chips, clip, fill, line, loop, mix, n, oval, place, rng, solid, spline, stalk, tones, volume } from "./craft.mjs";

const { PI, cos, sin } = Math;

/** Tubercule bosselé : bourgeons en saillie, anneaux qui épousent chaque bosse, peau rosée tachée de terre. */
const tuber = (points, knobs, t, seed, options) => {
  const d = loop(points), random = rng(seed), xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const bud = ([x, y, r, turn]) => place(x, y, turn, 1, line(`M${-r} 0Q0 ${n(-r * 0.62)} ${r} 0M${n(-r * 0.7)} ${n(-r * 0.42)}Q0 ${n(-r * 0.92)} ${n(r * 0.7)} ${n(-r * 0.42)}`, t.dark, 2.8)
    + line(`M${n(-r * 0.92)} 3Q0 ${n(-r * 0.62 + 3)} ${n(r * 0.92)} 3`, t.light, 1.6) + solid(`M-4.500 ${n(-r * 0.62)}Q0 ${n(-r * 0.62 - 9)} 4.500 ${n(-r * 0.62)}Q0 ${n(-r * 0.62 + 4)}-4.500 ${n(-r * 0.62)}Z`, tones("#c98a86", "#4d1f2c"), "", 1));
  return volume(d, t, chips(random, 26, box, 2, t.dark, ' opacity=".55"') + knobs.map(bud).join(""), { lit: [0, 0, 1], shift: 0.6, ...options });
};
const sunchokes = () => {
  const skin = tones("#dfb48f", "#6b2f35", "#fff1d2"), back = tones("#d3a083", "#65293a", "#ffe9cc"), flesh = tones("#f8efd6", "#9c7450", "#ffffff");
  const behind = [[112, 38], [128, 18], [146, 24], [150, 42], [170, 40], [188, 54], [184, 76], [168, 84], [172, 102], [152, 112], [130, 102], [112, 92], [102, 70]];
  const front = [[20, 104], [24, 84], [44, 78], [56, 86], [66, 66], [88, 62], [98, 80], [116, 84], [136, 92], [140, 114], [126, 126], [128, 148], [110, 160], [92, 148], [72, 158], [48, 152], [44, 132], [26, 124]];
  const cut = "M116 158C112 136 130 122 150 124C166 116 186 128 184 146C194 160 184 180 166 180C150 192 122 182 116 158Z";
  return tuber(behind, [[134, 34, 13, -8], [172, 60, 13, 50], [144, 74, 18, 14]], back, 5, { lit: null, glint: [120, 54, 3.500, 9, 18] })
    + tuber(front, [[40, 96, 14, -46], [82, 80, 14, 0], [122, 104, 13, 60], [70, 122, 22, -10], [108, 140, 14, 130]], skin, 9, { lit: null, glint: [46, 88, 9, 3.600, -18] })
    + solid(cut, { ...flesh, line: skin.line }, `<path d="${cut}" fill="none" stroke="${skin.shade}" stroke-width="9"/>` + line("M126 156C124 142 134 132 148 133", "#ffffff", 5) + line("M133 160C136 172 158 176 172 164C178 158 178 150 174 144", "#e9d9b2", 3.2) + line("M142 148L146 151M156 146L159 150M150 160L154 158M163 155L165 152", "#e2cfa2", 2.4), 2.6);
};

/** Potimarron : toupie rouge orangé aux côtes effacées, quartier ouvert sur la chair jaune et les graines. */
const kuri = () => {
  const t = tones("#e4572a", "#6a0f1c", "#ffc27a"), f = tones("#f9b638", "#a34a12", "#fff0ae"), body = "M92 32C104 32 110 40 118 52C136 74 168 88 170 126C172 164 138 184 94 184S14 164 16 126C18 88 50 74 66 52C74 40 80 32 92 32Z";
  const seed = ([x, y, a]) => place(x, y, a, 1, solid("M0-9C6-4 6 5 0 9C-6 5-6-4 0-9Z", tones("#fff2d2", "#a8703a"), line("M-1.500-4V3", "#ffffff", 1.4), 1.2));
  const wedge = "M110 178C108 146 134 112 180 104C194 136 176 180 134 190C122 192 112 188 110 178Z", hollow = "M130 170C130 150 148 132 172 126C176 148 160 170 140 176C134 178 130 176 130 170Z";
  return volume(body, t, line("M84 44C58 78 38 104 44 156M100 44C126 78 146 104 142 156M92 40C92 90 92 130 93 182", t.dark, 3.4, ' opacity=".42"') + chips(rng(6), 26, [24, 70, 164, 178], 1.8, t.light, ' opacity=".7"'), { lit: [22, 18, 0.68], glint: [42, 118, 7, 19, 20] })
    + solid("M76 42C80 32 80 20 74 8C82 2 94 2 100 7C98 20 102 32 110 41C100 48 86 48 76 42Z", tones("#cda565", "#4a2c18", "#fff0c0"), line("M86 42C88 30 88 18 84 8M98 41C94 30 92 18 93 7", "#8a6234", 2.4))
    + solid(wedge, { ...f, line: t.line }, `<path d="${wedge}" fill="none" stroke="${t.base}" stroke-width="10"/>` + line("M118 172C118 146 142 120 174 112", f.light, 4) + solid(hollow, tones("#ee8f22", "#96380c"), line("M134 170C146 158 158 146 172 128M142 174C154 164 164 150 174 140M130 160C140 150 152 140 164 132", "#ffc65c", 2.6), 1.4) + [[142, 164, 40], [153, 152, 58], [164, 139, 34], [157, 163, 20], [167, 150, 48]].map(seed).join(""), 2.6);
};

const GREEN = color => tones(color, "#12331f", "#eef6a0");
/** Feuille d'estragon : ruban étroit et lisse, une seule nervure, légèrement arqué. */
const blade = (x, y, angle, length, color, bend) => {
  const t = GREEN(color), w = length * 0.085, d = `M0 0C${n(-w)} ${n(-length * 0.22)} ${n(bend - w * 1.3)} ${n(-length * 0.66)} ${n(bend * 1.7)} ${-length}C${n(bend + w * 1.500)} ${n(-length * 0.66)} ${n(w * 1.300)} ${n(-length * 0.22)} 0 0Z`, rib = `M0-2C${n(bend * 0.1)} ${n(-length * 0.34)} ${n(bend * 0.8)} ${n(-length * 0.7)} ${n(bend * 1.6)} ${n(-length * 0.93)}`;
  return place(x, y, angle, 1, solid(d, t, fill(`${rib}L${n(length)} ${-length}V0Z`, t.shade) + line(rib, mix(color, "#f6fbd0", 0.6), 1.8), 1.5));
};
const tarragonSprig = (points, pairs, length, color) => {
  const d = spline(points), last = points.at(-1), at = u => { const k = u * (points.length - 1), i = Math.min(points.length - 2, Math.floor(k)), r = k - i; return [points[i][0] + (points[i + 1][0] - points[i][0]) * r, points[i][1] + (points[i + 1][1] - points[i][1]) * r]; };
  const leaves = Array.from({ length: pairs }, (_, i) => { const u = 0.3 + 0.62 * i / (pairs - 1), [x, y] = at(u), side = i % 2 ? 1 : -1; return blade(x, y, side * (78 - u * 40), length * (1.12 - u * 0.36), mix(color, "#d2e67a", u * 0.34), side * -9); });
  return line(d, "#3f6b2c", 6) + line(d, "#a9cf6c", 3.2) + leaves.join("") + [-24, 22, -2].map((a, i) => blade(last[0], last[1] + 4, a + 2, length * [0.56, 0.52, 0.74][i], mix(color, "#d8ec84", 0.42), 2)).join("");
};
const tarragon = () => tarragonSprig([[92, 194], [84, 146], [70, 104], [62, 62]], 7, 66, "#5fa24c") + tarragonSprig([[104, 196], [116, 150], [128, 100], [134, 54]], 8, 70, "#6fb256");

/** Cerfeuil : dentelle triangulaire de petites folioles profondément découpées, séparées par du vide. */
const LEAFLET = "M0 2C-2-1-5-1-8-3C-13-3-15-8-12-11C-9-13-7-11-5-9C-7-13-12-14-12-19C-10-24-5-21-4-16C-5-21-6-27 0-30C6-27 5-21 4-16C5-21 10-24 12-19C12-14 7-13 5-9C7-11 9-13 12-11C15-8 13-3 8-3C5-1 2-1 0 2Z";
const leaflet = (x, y, angle, size, color) => {
  const t = GREEN(color);
  return place(x, y, angle, size, `<path d="${LEAFLET}" fill="${t.base}" stroke="${t.line}" stroke-width="3.400" stroke-linejoin="round" paint-order="stroke"/>` + line("M0 0V-23M0-6L-8-8M0-6L8-8M0-10L-8-18M0-10L8-18", mix(color, "#f6fbc8", 0.55), 1.4));
};
const chervilFrond = (x, y, angle, scale, color) => {
  const wing = side => [[-14, 40, 58], [-44, 24, 50]].map(([v, len, a]) => {
    const u = side * sin(a * PI / 180), w = -cos(a * PI / 180), at = k => [u * len * k, v + w * len * k];
    const [ex, ey] = at(1), [mx, my] = at(0.52);
    return { rib: `M0 ${v}L${n(ex)} ${n(ey)}`, leaves: (len > 30 ? leaflet(mx, my, side * (a + 62), 0.62, mix(color, "#173a20", 0.12)) + leaflet(mx, my, side * (a - 58), 0.6, color) : "") + leaflet(ex, ey, side * a, len > 30 ? 0.92 : 0.8, side < 0 ? mix(color, "#e2f08c", 0.12) : color) };
  });
  const wings = [...wing(-1), ...wing(1)], ribs = "M0 4V-68" + wings.map(w => w.rib).join("");
  return place(x, y, angle, scale, line(ribs, "#4a7a34", 5) + line(ribs, "#b4d67c", 2.4) + wings.map(w => w.leaves).join("") + leaflet(0, -66, 0, 1.02, mix(color, "#e8f49a", 0.22)));
};
const chervil = () => {
  const stems = "M98 196C102 164 99 140 100 112M99 176C82 162 62 154 46 138M100 168C120 156 138 146 154 130";
  return line(stems, "#4a7a34", 6) + line(stems, "#b4d67c", 3.2) + chervilFrond(48, 140, -40, 0.86, "#67ab4e") + chervilFrond(152, 132, 38, 0.86, "#5da349") + chervilFrond(100, 116, 0, 1.12, "#74b654");
};

/** Fond de veau : petite russe de cuivre, jus brun et brillant, os à moelle posé devant. */
const vealStock = () => {
  const c = tones("#cf7a45", "#4a1420", "#ffe2b0"), s = tones("#7a3417", "#260a0c", "#f0a860"), tin = tones("#d8d5cf", "#5c4a4c", "#ffffff"), iron = tones("#8d6a3c", "#2e1a14", "#ffe6a4"), bone = tones("#f4e6c8", "#8a6440", "#ffffff");
  const pot = "M16 84C18 110 20 134 24 154C30 176 126 176 132 154C136 134 138 110 140 84Z", surface = "M23 88A55 15.500 0 0 1 133 88A55 15.500 0 0 1 23 88Z";
  return line("M52 58C44 44 60 36 52 18M82 54C74 38 92 28 82 8M112 58C104 44 120 36 112 18", "#ffffff", 8, ' opacity=".55"')
    + solid("M132 92C152 86 174 78 192 72C200 71 200 83 193 85C172 92 154 100 134 108Z", iron, line("M140 96C158 90 176 83 192 77", iron.light, 3)) + oval(189, 78, 3, 2.4, iron.line)
    + solid(pot, c, fill("M96 76C104 110 100 146 84 176H150V76Z", c.shade) + fill("M120 76C126 110 122 146 108 176H150V76Z", c.dark) + line("M30 108C31 126 33 140 37 152", "#fff3dc", 7) + line("M47 112C48 128 49 142 52 156", c.light, 4))
    + `<ellipse cx="78" cy="84" rx="62" ry="19.500" fill="${tin.base}" stroke="${c.line}" stroke-width="4.800"/>` + oval(78, 86, 55.5, 16, tin.dark)
    + clip(surface, fill(surface, s.base) + fill("M23 88C40 104 116 104 133 88V110H23Z", s.dark) + line("M34 84C46 77 64 75 84 75", "#ffd9a4", 4.600) + line("M94 75.500L102 76.500", "#ffd9a4", 4) + [[62, 91, 9, 2.8], [96, 88, 12, 3.2], [82, 97, 6, 2], [112, 93, 5, 1.8]].map(([x, y, a, b]) => oval(x, y, a, b, s.line) + oval(x, y - 0.5, a - 1.8, b - 1, "#c9753a")).join("")) + `<ellipse cx="78" cy="84" rx="62" ry="19.500" fill="none" stroke="${mix(c.base, "#fff0d0", 0.4)}" stroke-width="2.600"/>`
    + place(146, 134, 8, 1, solid("M-30 0C-24 14-24 26-32 40C-22 54 22 54 32 40C24 26 24 14 30 0Z", bone, fill("M6-4C10 16 8 34 2 56H40V-4Z", bone.shade) + line("M-20 14C-17 24-18 32-22 40", "#ffffff", 4) + fill("M-28 34C-18 30-8 38 2 34C14 38 22 32 30 36L32 46C16 56-18 56-32 44Z", "#c4545a", ' opacity=".9"') + line("M-24 41C-10 48 10 48 24 42", "#e88a86", 2.4))
      + `<ellipse rx="30" ry="14" fill="${bone.base}" stroke="${bone.line}" stroke-width="4.600"/>` + oval(0, 0, 28.5, 12.6, bone.light) + oval(1, 1, 18, 8, "#eeb9a4", ` stroke="${mix("#eeb9a4", "#7a2c34", 0.5)}" stroke-width="2"`) + oval(-4, -1.5, 8, 2.800, "#fff0e4"));
};

export const refinedKitchen = {
  "Topinambour": () => canvas(sunchokes()), "Potimarron": () => canvas(kuri()), "Estragon": () => canvas(tarragon()), "Cerfeuil": () => canvas(chervil()), "Fond de veau": () => canvas(vealStock()),
};
