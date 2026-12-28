/** Dessins soignés, garde-manger : fromages et charcuteries. */
import { blob, canvas, clip, fill, line, mix, n, oval, place, rng, solid, tones } from "./craft.mjs";

const { PI, cos, sin, sqrt } = Math;

/** Persillage : filets cassés et mouchetures serrées autour, comme les trous de piquage du bleu. */
const veins = (random, [left, top, right, bottom], columns) => {
  const pale = [], blue = [], deep = [], fleck = (list, x, y, r) => list.push(`M${[0, 1, 2, 3, 4].map(i => { const a = i * 1.26 + random(), k = r * (0.8 + random() * 0.7); return `${n(x + cos(a) * k)} ${n(y + sin(a) * k)}`; }).join("L")}Z`);
  for (let c = 0; c < columns; c++) {
    let x = left + (right - left) * (c + 0.2 + random() * 0.6) / columns;
    const reach = top + (bottom - top) * (0.55 + random() * 0.5);
    for (let y = top + random() * 10; y < reach; y += 3.4) {
      x += (random() - 0.5) * 6;
      fleck(blue, x, y, 1.5 + random() * 1.7);
      if (random() > 0.55) fleck(deep, x, y, 1.2 + random() * 1.3);
      if (random() > 0.35) fleck(pale, x + (random() - 0.5) * 22, y + (random() - 0.5) * 8, 1.3 + random() * 2.4);
      if (random() > 0.72) fleck(blue, x + (random() - 0.5) * 24, y, 1 + random() * 1.7);
    }
  }
  return fill(pale.join(""), "#a9bfb8") + fill(blue.join(""), "#5f8890") + fill(deep.join(""), "#2c515d");
};
/** Gorgonzola : pointe crémeuse à gauche, croûte beige à droite. */
const gorgonzola = () => {
  const t = tones("#f8edcc", "#8a7450", "#fffdf0"), random = rng(14);
  const top = "M14 96C54 78 96 60 134 46C160 52 180 66 188 86C130 88 70 92 14 96Z", face = "M14 96C70 92 130 88 188 86C190 106 189 128 186 146C128 152 74 156 24 158C16 140 13 116 14 96Z";
  return solid(face, t, fill("M10 140C70 142 140 134 196 124V170H10Z", t.shade) + veins(random, [28, 100, 172, 152], 9) + fill("M174 80H196V152H174C180 130 180 104 174 80Z", "#d9b47c") + fill("M174 80C180 104 180 130 174 152", "#c79d63"))
    + solid(top, { ...t, base: "#fffae6" }, `<g transform="matrix(1 0 -.6 .5 58 24)">${veins(random, [62, 50, 186, 132], 7)}</g>` + fill("M130 40C164 48 184 64 190 90L173 90C168 72 150 58 122 52Z", "#e2c08a"))
    + fill("M22 158C14 154 10 162 16 166C24 172 44 168 58 166C68 164 66 156 56 156Z", "#fffbe8", ` stroke="${t.line}" stroke-width="2"`);
};

/** Mimolette : boule croûtée criblée de cratères, quartier orange vif posé devant. */
const mimolette = () => {
  const rind = tones("#c39a56", "#54351d", "#ffe7a6"), flesh = tones("#f58a22", "#a8380f", "#ffd96a"), random = rng(8), ball = "M20 88C18 52 46 28 84 28C124 28 150 54 148 90C146 128 118 150 82 150C46 150 22 124 20 88Z";
  const pits = Array.from({ length: 74 }, (_, i) => { const r = sqrt((i + 0.5) / 74), a = i * 2.4 + random() * 0.5, x = 84 + 63 * r * cos(a), y = 89 + 60 * r * sin(a), s = 2 + random() * 2.6; return oval(x, y, s * (1.15 - r * 0.5), s, rind.dark) + oval(x + 0.9, y + 1.2, s * 0.62 * (1.15 - r * 0.5), s * 0.5, rind.light); }).join("");
  const outer = "M-66-20C-62 24-32 50 4 50C42 50 68 22 68-20Z", face = "M-58-20C-54 18-28 42 4 42C36 42 60 18 60-20Z";
  const holes = [[-30, -4, 3], [-8, 14, 4], [16, -2, 2.6], [34, 8, 3.4], [6, 29, 2.6], [-22, 18, 2], [44, -9, 2]].map(([x, y, r]) => oval(x, y, r * 1.3, r * 0.8, flesh.dark) + oval(x + 0.6, y + 0.9, r * 0.8, r * 0.3, flesh.light)).join("");
  return solid(ball, rind, fill("M102 20C128 60 108 120 40 146L170 170V20Z", rind.shade) + fill("M136 40C146 92 122 134 60 152L170 170V40Z", rind.dark) + oval(56, 56, 22, 14, rind.light, ' transform="rotate(-38 56 56)"') + pits)
    + place(122, 126, -14, 1.02, solid("M-66-20L-50-38H76L68-20Z", { ...flesh, base: flesh.light }, line("M-56-22L-46-34", rind.base, 6) + line("M66-20L75-37", rind.base, 6)) + solid(outer, rind) + clip(face, fill(face, flesh.base) + fill("M-60 20C-20 34 30 24 62-14V60H-60Z", flesh.shade) + line("M-49-13C-46 10-32 26-14 32", flesh.light, 5) + holes) + line("M-58-20H60", "#ffe08a", 2.4));
};

const MILK = tones("#fdfaf0", "#7a7468", "#ffffff");
/** Burrata : bourse nouée intacte derrière, bourse ouverte et sa crème filante devant. */
const burrata = () => {
  const t = { ...MILK, line: "#a39b88", shade: "#e9e3d2", dark: "#d3cbb7" };
  const pouch = "M-46 16C-50-8-28-24-9-34C-15-42-23-48-20-56C-11-61-5-54 0-51C5-56 13-62 21-57C24-49 15-42 9-34C28-24 50-8 46 16C42 42 22 50 0 50S-42 42-46 16Z";
  const whole = place(130, 74, 10, 1.02, solid(pouch, t, fill("M18-40C32-10 24 30-22 54H70V-40Z", t.shade) + fill("M38-18C42 14 26 40-6 54H70V-18Z", t.dark) + line("M-5-30C-14-14-26-6-34 8M0-30C-3-12-6 0-6 14M5-30C12-14 22-8 30 6", t.dark, 2.6)) + line("M-10-34C-4-30 4-30 10-34", "#5d8f45", 6) + line("M-9-35C-4-32 3-32 8-35", "#93bf6a", 2));
  const body = "M20 126C16 96 42 76 78 76C114 76 140 97 136 129C132 158 108 171 78 171S24 157 20 126Z";
  const torn = "M50 116C48 106 58 107 62 99C68 92 74 101 80 95C88 90 92 99 99 98C108 100 104 110 112 114C118 122 110 128 114 136C112 146 116 156 108 164C90 172 66 172 50 164C42 156 48 148 43 140C40 130 48 126 50 116Z";
  const cream = "M58 122C62 112 72 116 78 110C86 106 92 114 98 114C106 120 100 128 105 136C108 146 104 152 112 158C124 162 140 164 138 173C134 184 106 180 92 183C76 188 44 187 38 177C35 168 50 166 54 156C58 146 50 134 58 122Z";
  const folds = ["M66 126C74 120 80 128 88 122C92 120 96 122 98 126", "M62 140C70 134 74 144 84 138C90 134 96 138 100 144", "M62 156C72 150 78 160 90 153C96 150 100 154 104 159", "M56 171C70 166 84 175 100 169C110 166 118 169 124 172"];
  return whole + solid(body, t, fill("M104 72C126 106 114 150 60 178H150V72Z", t.shade) + fill("M124 92C136 126 118 152 84 174H150V92Z", t.dark) + line("M32 110C38 96 48 89 60 86", "#ffffff", 6) + line("M94 83C106 88 116 96 122 106M36 134C36 144 40 152 46 158", t.dark, 2.4))
    + fill(torn, "#d8c9a6", ` stroke="${t.line}" stroke-width="2.4"`)
    + solid(cream, { ...t, line: "#b9ab8c", base: "#fffcf0" }, fill("M84 104C112 130 96 166 30 184V196H150V104Z", "#f6eedb") + folds.map(f => line(f, "#dccfae", 4.2) + line(f, "#ffffff", 3, ' transform="translate(-1 -3.4)"')).join(""), 1.3);
};

/** Jambon blanc : tranches souples en éventail, fine couenne claire, muscles séparés de filets pâles. */
const hamSlice = (x, y, angle, scale, color) => {
  const t = tones(color, "#a8405a", "#fff3ea"), d = "M-62 12C-68-20-44-50-8-52C30-56 64-34 66 0C68 34 40 52 4 52C-28 54-56 44-62 12Z";
  return place(x, y, angle, scale, `<path d="${d}" fill="#fbeedd" stroke="${mix(color, "#8a3a48", 0.5)}" stroke-width="4"/>` + clip(d, place(3, -1, 0, 0.9, fill(d, t.base) + clip(d, fill("M-70 26C-30 44 30 34 70-20V70H-70Z", t.shade) + fill("M-40-22C-20-46 20-48 40-34C16-34-14-26-30-8C-42-2-50-8-40-22Z", t.light)
    + line("M-60 0C-34-8-16 6 2-6C16-16 30-14 62-24", "#fbe6dc", 3.4) + line("M2-6C-2 12 10 26 6 54M-30-1C-34 14-28 30-36 44", "#fbe6dc", 2.8) + line("M22 8C32 12 42 8 50 2M-14 18C-10 24-10 30-14 36M18 30C26 32 34 28 40 22M-6-30C6-34 16-32 24-28", t.dark, 2) + [[-44, 14], [-24, 22], [34, -4], [20, 18], [-12, -18], [46, 16], [-6, 36]].map(([a, b]) => oval(a, b, 2, 1.4, "#fbe6dc")).join("")))));
};
const cookedHam = () => {
  const t = tones("#f4a9ae", "#a8405a", "#fff3ea"), roll = "M34 128C48 106 92 96 128 102C152 106 170 120 168 136C166 152 146 162 116 164C80 168 44 164 34 150C28 144 30 134 34 128Z";
  return hamSlice(112, 70, 12, 1.02, "#ee9ba4") + hamSlice(88, 88, -10, 1.04, "#f2a4aa")
    + solid(roll, t, fill("M30 142C70 156 130 152 172 124V176H30Z", t.shade) + fill("M30 154C80 164 140 160 172 142V176H30Z", t.dark) + fill("M46 128C62 112 100 106 126 110C104 112 74 118 60 130C52 136 40 136 46 128Z", t.light) + line("M58 142C86 132 118 138 150 124M92 137C96 146 92 154 96 164", "#fbe6dc", 3))
    + `<path d="M34 128C26 138 28 152 38 156C50 158 56 146 50 138C46 132 38 134 38 142" fill="none" stroke="#a8596a" stroke-width="7" stroke-linecap="round"/>` + line("M34 129C27 138 29 151 38 154C49 156 54 146 49 139C46 134 39 136 39 142", "#fbeedd", 3.6);
};

/** Poivre concassé : éclats irréguliers le long d'une croûte. */
const pepper = (random, count, spot) => { const dark = [], pale = []; for (let i = 0; i < count; i++) { const [x, y] = spot(random(), random()); (random() > 0.3 ? dark : pale).push(blob(x, y, 1.6 + random() * 2.2, 1.4 + random() * 1.6, random, 0.7, 5)); } return fill(dark.join(""), "#2b1a16") + fill(pale.join(""), "#b08a5e"); };
/** Guanciale : joue séchée au poivre, gras blanc dominant, deux veines de maigre qui s'amincissent. */
const guanciale = () => {
  const crust = tones("#6f4634", "#24100f", "#e9b98a"), fat = tones("#fbeee0", "#a0624f", "#ffffff"), random = rng(6);
  const top = "M12 86C30 70 62 58 92 52C112 46 124 56 142 58C160 58 178 68 188 82C150 78 116 78 84 82C56 86 32 90 12 86Z", face = "M12 86C32 90 56 86 84 82C116 78 150 78 188 82C194 96 188 110 172 116C156 120 144 126 132 138C116 150 86 148 66 144C44 142 24 130 14 112C10 102 10 94 12 86Z";
  const lean = ["M4 90C44 96 84 88 116 84C150 82 170 84 196 86V93C166 90 142 91 112 96C80 102 40 106 4 100Z", "M52 128C58 116 78 120 92 118C108 114 112 122 126 116C142 108 160 104 178 106C168 114 152 114 140 122C130 132 118 142 98 140C78 140 60 138 52 128Z"];
  const slice = "M42 156C64 140 108 138 142 144C158 147 166 158 156 166C132 178 74 178 46 170C36 167 34 162 42 156Z";
  return solid(top, crust, fill("M40 74C66 54 110 48 144 54C112 56 74 64 52 80Z", crust.light, ' opacity=".5"') + pepper(random, 88, (u, v) => [18 + u * 166, 54 + v * 34 + (1 - sin(u * PI)) * 14]))
    + solid(face, fat, fill("M12 124C70 146 140 124 196 86V170H12Z", "#f1d9c8") + fill(lean.join(""), "#a93a3a") + line("M20 97C60 98 100 91 140 88", "#cf6a5c", 2.6) + line("M112 128C128 124 140 114 158 109", "#cf6a5c", 2.4) + line("M70 126C80 124 92 128 102 122M98 134C110 134 118 126 128 122", "#f3cfc0", 2) + line("M8 98C16 128 44 144 72 146C96 150 124 148 134 137C146 125 160 120 174 116C190 110 194 96 188 80", "#6f4634", 6) + pepper(random, 26, u => [20 + u * 116, 120 + sin(u * PI * 0.7) * 25]))
    + place(20, 14, 0, 1, solid(slice, fat, fill("M44 160C72 148 116 146 156 156L152 164C116 156 76 160 46 168Z", "#b8443f") + line("M60 159C84 153 112 152 138 156", "#d9786a", 2) + line("M42 170C70 180 130 180 158 166", "#6f4634", 5), 1.6));
};

export const refinedLarder = {
  "Gorgonzola": () => canvas(gorgonzola()),
  "Mimolette": () => canvas(mimolette()),
  "Burrata": () => canvas(burrata()),
  "Jambon blanc": () => canvas(cookedHam()),
  "Guanciale": () => canvas(guanciale()),
};
