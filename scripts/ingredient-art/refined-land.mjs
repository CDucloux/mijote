/**
 * Dessins soignés, terre : volailles, feuilles, baies et pâtes, construits d'après les
 * photos de la base, sur la toile de 200 de craft.mjs.
 */
import { GOLDEN, beads, berry, canvas, clip, fill, line, mix, n, nest, place, sepals, tones, toothedLeaf } from "./craft.mjs";

const { cos, max, sin, sqrt } = Math;

/** Poulet cru prêt à cuire : corps bombé, cuisse devant, aile repliée. */
const chicken = ()=>{const t=tones("#f1c9a6","#8a3b2c"),B="M20 116C16 80 44 52 86 49C122 46 150 62 161 86C171 106 166 130 148 143C124 158 62 160 38 148C25 141 21 130 20 116Z",
 C="M80 122C80 95 108 82 133 90C150 95 162 97 176 92L183 107C166 117 153 133 135 143C111 156 81 149 80 122Z", A="M27 126C42 113 64 118 84 132C95 140 90 152 78 152C60 154 42 152 32 146C24 141 22 132 27 126Z", K="M138 74C154 68 164 71 176 62L185 75C174 86 162 92 148 98Z";
 const bone=(x,y,r)=>place(x,y,r,1,fill("M-9-6H4C6-13 15-12 14-4C20-1 17 9 10 7C6 11 2 9 3 6H-9Z","#f8ecd6")+fill("M-9 1H14C18 3 16 9 10 7C6 11 2 9 3 6H-9Z","#dcc4a4")+line("M-9-6V6","#c9604d",4));
 return bone(186,66,-36)+clip(K,fill(K,t.shade)+fill("M138 92C154 88 168 84 188 72V100H138Z",t.dark))
 +clip(B,fill(B,t.base)+fill("M20 122C44 152 120 152 168 96V170H10Z",t.shade)+fill("M24 136C60 158 124 154 160 124V170H20Z",t.dark)+fill("M30 98C34 72 60 57 92 56C74 64 54 78 48 104C44 116 32 114 30 98Z",t.light)+line("M112 52C100 62 90 74 86 90","#dba280",2.6)+fill("M70 124C72 88 106 74 136 84C150 88 164 92 176 88L170 100L90 150Z",t.dark)
  +beads([[60,92],[70,84],[66,102],[80,74],[78,96],[56,112],[92,66],[128,64],[138,72],[118,70]],1.1,t.dark))
 +bone(188,101,-20)+clip(C,fill(C,t.base)+fill("M80 128C104 146 140 132 184 100V160H76Z",t.shade)+fill("M90 144C114 152 140 138 160 118L170 150H90Z",t.dark)+fill("M90 116C92 100 112 92 130 97C116 101 104 108 100 120C98 128 89 127 90 116Z",t.light)+beads([[118,112],[128,106],[112,122],[126,120],[140,110],[138,120]],1.1,t.dark))
 +clip(A,fill("M20 160V108H104V160Z",t.base)+fill("M24 138C44 150 70 146 96 142V160H20Z",t.shade)+line("M52 122C60 130 60 140 54 150",t.dark,2.4)+fill("M34 128C44 121 58 123 68 128C56 127 44 129 38 134C33 137 30 132 34 128Z",t.light))
 +line("M27 126C42 113 64 118 84 132",t.dark,2)+fill("M100 62C110 58 122 58 130 62C120 62 110 64 104 68C99 70 96 65 100 62Z",t.shine,' opacity=".75"')};

/** Un blanc de poulet : bout large bombé, pointe fine, fibres qui suivent la longueur. */
const fillet = (x, y, angle, scale) => {
  const t = tones("#f3b29a", "#a33f4a", "#fff0dc"), d = "M-84 16C-80 2-58-8-36-18C-8-31 30-40 58-30C82-21 90 0 78 17C66 33 34 34 6 36C-22 38-48 40-66 34C-78 30-86 24-84 16Z";
  return place(x, y, angle, scale, `<path d="${d}" fill="none" stroke="${t.dark}" stroke-width="2.4"/>` + clip(d, fill(d, t.base) + fill("M-90 26C-50 28 0 26 40 14C62 6 78-6 82-20L104 0V50H-90Z", t.shade) + fill("M-90 34C-40 38 10 34 50 24C68 18 80 8 86-4L104 10V54H-90Z", t.dark)
    + fill("M-50-6C-20-22 20-32 48-26C30-22-2-14-30 0C-46 8-62 8-50-6Z", t.light) + fill("M2-23C16-28 32-30 44-27C34-25 20-21 8-17C0-15-6-19 2-23Z", t.shine) + line("M-70 14C-40 6 0 0 40-8M-56 22C-20 16 24 10 62-2M-30 28C4 24 40 18 66 8", t.dark, 1.7, ' opacity=".55"')));
};
const chickenBreast = () => fillet(94, 78, -27, 0.98) + fillet(108, 124, -20, 1.06);

/** Feuille d'épinard : limbe large et arrondi, gaufré entre les nervures, base à l'origine. */
const spinachLeaf = (x, y, angle, scale, color) => {
  const t = tones(color, "#0f3322", "#e6f28a"), d = "M0 0C-7 3-15 7-22 2C-33-6-35-24-31-40C-27-57-14-72-1-80C14-72 28-56 32-39C35-23 33-7 22 1C15 6 7 3 0 0Z";
  const bumps = [[-17, -13], [-20, -33], [-13, -53], [16, -15], [20, -35], [13, -54]].map(([bx, by], i) => fill(`M${bx - 8} ${by + 3}C${bx - 8} ${by - 8} ${bx + 4} ${by - 11} ${bx + 8} ${by - 5}C${bx + 3} ${by - 5} ${bx - 3} ${by - 2} ${bx - 8} ${by + 3}Z`, i < 3 ? t.light : t.base, i < 3 ? "" : ' opacity=".8"')).join("");
  return place(x, y, angle, scale, `<path d="${d}" fill="none" stroke="${t.line}" stroke-width="2.4"/>` + clip(d, fill(d, t.base) + fill("M0 6C3-20 2-50-1-84H44V10Z", t.shade) + bumps
    + line("M0-10C-10-12-20-18-29-27M0-10C10-12 20-18 29-27M0-28C-9-31-18-38-26-48M0-28C9-31 18-38 26-48M0-46C-7-49-12-55-17-63M0-46C7-49 12-55 17-63", t.dark, 1.8)) + line("M0 4C2-20 1-46-1-68", mix(color, "#f0f6b8", 0.62), 3.2));
};
/** Botte d'épinards : tiges charnues réunies au collet rose, grandes feuilles qui se recouvrent. */
const spinach = () => {
  const leaves = [[58, 112, -62, 0.92, "#37753a"], [146, 110, 58, 0.96, "#336f38"], [76, 98, -31, 1.05, "#458a3d"], [127, 96, 26, 1.02, "#3d803c"], [102, 112, -3, 1.14, "#57a046"]];
  const stems = leaves.map(([x, y], i) => { const d = `M${x} ${y}C${n((x + 104) / 2)} ${y + 24} ${n(100 + (i - 2) * 1.5)} 146 104 176`; return line(d, "#5f8f3c", 7.5) + line(d, "#a6cc6a", 4); }).join("");
  return stems + fill("M96 164C99 162 109 162 112 164L109 184C107 190 101 190 99 184Z", "#c4577c") + fill("M97 164C99 163 102 163 103 164L103 186C100 188 99 184 99 182Z", "#e58ea8") + line("M101 187L99 196M106 187L109 195", "#c4577c", 1.8) + leaves.map(leaf => spinachLeaf(...leaf)).join("");
};

/** Cônes en spirale, chacun fait de rangées de perles jusqu'à sa pointe. */
const romanesco = ()=>{const N=34,R=66,pts=[];for(let i=0;i<N;i++){const r=R*sqrt((i+.1)/N),a=i*GOLDEN-.9,q=r/R;pts.push({x:100+r*cos(a)*1.06,y:112+r*sin(a)*.62-46*(1-q*q),s:11+7.5*q,q,a,lean:cos(a)*q})}
 pts.sort((a,b)=>a.y-b.y);
 const bud=({x,y,s,a,q,lean})=>{const li=(-cos(a)*.8-sin(a)*.2)*q,c=mix(mix("#bcd84f","#6d9330",max(0,-li)*.8),"#e6ef86",max(0,li)*.45+(1-q)*.2),t=tones(c,"#2c4a1a","#fdfcc0"),h=s*1.75;
  const X=v=>x+lean*v*s*.55,O=`M${n(x-s*1.08)} ${n(y+s*.3)}Q${n(x-s*.75)} ${n(y-h*.5)} ${n(X(1))} ${n(y-h)}Q${n(x+s*.75)} ${n(y-h*.5)} ${n(x+s*1.08)} ${n(y+s*.3)}Q${n(x)} ${n(y+s*.95)} ${n(x-s*1.08)} ${n(y+s*.3)}Z`;
  const D=[],M=[],H=[],r0=s*.27;[[0,6,1],[.26,5,.86],[.5,4,.66],[.71,3,.42],[.88,1,0]].forEach(([v,k,w],j)=>{for(let i=0;i<k;i++){const u=k>1?(i/(k-1)*2-1)*w*.84:0,px=X(v)+u*s,py=y+s*.34*(1-u*u)-v*h*.98+s*.06;(u>.3?D:M).push([px,py]);if(u<.1)H.push([px-s*.07,py-s*.09])}});
  return `<path d="${O}" fill="${t.line}" stroke="${t.line}" stroke-width="1.6"/>`+beads(D,r0,t.shade)+beads(M,r0,t.base)+beads(H,r0*.5,t.light)};
 const leaf=(x,y,r,s,c)=>{const t=tones(c,"#12331f","#eef6a0"),O="M0 6C-22 4-36-16-30-40C-27-54-14-60-6-70C-2-64 6-66 10-60C26-52 34-36 30-18C27-4 14 6 0 6Z";return place(x,y,r,s,clip(O,fill(O,t.base)+fill("M2 8C4-20 4-46-4-72H40V8Z",t.shade)+fill("M-28-20C-30-40-18-52-8-62C-14-46-18-34-18-18Z",t.light))+line("M0 6C1-20 0-40-5-60M0-8L-20-26M1-14L20-32M0-28L-14-44M0-34L14-50","#dfe9b4",2.6))};
 return leaf(48,150,-66,1,"#5f9447")+leaf(152,150,66,1,"#4f8640")+leaf(62,170,-28,.8,"#6ba34e")+leaf(140,170,30,.8,"#5a9145")+fill("M32 122C32 84 62 58 100 58S168 84 168 122C166 158 136 172 100 172S34 158 32 122Z","#4f7026")+pts.map(bud).join("")+leaf(100,196,4,.62,"#7bb058")+leaf(66,186,-52,.62,"#6ba34e")+leaf(134,186,52,.62,"#5f9447")};

const BLACKBERRY = { ink: "#160a22", deep: "#26143a", bright: "#7b4a9c", shine: "#f1e4fa" };
const RASPBERRY = { ink: "#6d0f2c", deep: "#bf2348", bright: "#fb7a8c", shine: "#fff0ee" };
const blackberries = () => toothedLeaf(120, 60, 14, 1, "#5f9a46") + toothedLeaf(108, 64, -52, 0.95, "#6da850")
  + berry({ x: 134, y: 94, rx: 33, ry: 38, angle: 20, seed: 3, ...BLACKBERRY }) + sepals(148, 60, 24) + berry({ x: 68, y: 104, rx: 35, ry: 40, angle: -16, seed: 7, ...BLACKBERRY }) + sepals(56, 68, -20) + berry({ x: 112, y: 148, rx: 38, ry: 33, angle: 12, seed: 5, ...BLACKBERRY });
/** Framboise de face, creuse : couronne de grains autour du trou laissé par la tige. */
const hollowBerry = (x, y, seed) => {
  const { ink, deep, bright, shine } = RASPBERRY, rim = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2 + 0.2, lit = max(0, -cos(a) * 0.4 - sin(a) * 0.7 + 0.35), c = mix(deep, bright, Math.min(1, lit)); return { a, px: cos(a) * 20, py: sin(a) * 15 - 8, c, lit }; }).sort((p, q) => p.py - q.py);
  return berry({ x, y, rx: 40, ry: 38, angle: 0, seed, grain: 10, count: 64, ...RASPBERRY }) + place(x, y, 0, 1, `<ellipse cy="-8" rx="23" ry="18" fill="${ink}"/><ellipse cx="1" cy="-5" rx="17" ry="11" fill="${mix(ink, "#000000", 0.35)}"/>`
    + rim.map(({ a, px, py, c, lit }) => place(px, py, a * 180 / Math.PI, 1, `<ellipse rx="6.6" ry="5.6" fill="${c}" stroke="${ink}" stroke-width="1.500"/>`) + (lit > 0.3 ? `<ellipse cx="${n(px - 2)}" cy="${n(py - 2)}" rx="2.200" ry="1.300" fill="${shine}" opacity=".85"/>` : "")).join(""));
};
const raspberries = () => berry({ x: 126, y: 66, rx: 31, ry: 30, angle: 24, seed: 4, ...RASPBERRY }) + berry({ x: 54, y: 102, rx: 32, ry: 34, angle: -14, seed: 9, ...RASPBERRY }) + berry({ x: 152, y: 112, rx: 32, ry: 31, angle: 30, seed: 6, ...RASPBERRY })
  + toothedLeaf(88, 90, -68, 1, "#5f9a46") + toothedLeaf(90, 88, -4, 1.1, "#6da850") + hollowBerry(104, 134, 2);

const tagliatelle = () => nest({ width: 9.5, count: 22, seed: 11, inner: 22, outer: 74, loops: ["M40 62C10 44 34 14 66 36", "M146 42C176 20 200 50 170 78", "M166 136C198 150 172 188 140 166", "M50 150C20 170 14 144 32 122"], over: [[100, 102, 25, 18, 0.4, 0.4, 4.6], [96, 96, 58, 34, -0.6, 3.3, 5.8], [108, 108, 56, 42, 0.5, -0.2, 1.9], [98, 104, 68, 56, 0, 2, 3.7], [104, 98, 44, 62, 0.9, 3.6, 5.4]] });
const pappardelle = () => nest({ width: 21, count: 11, seed: 4, inner: 30, outer: 66, loops: ["M44 66C6 60 18 14 62 34", "M146 44C182 30 200 62 172 88", "M158 132C196 150 170 190 128 166"], over: [[100, 104, 34, 22, 0.5, 0.2, 3.8], [94, 92, 62, 34, -0.5, 3.3, 5.7], [112, 112, 54, 40, 0.6, -0.3, 1.8], [90, 112, 60, 48, 0.1, 1.7, 3.3]] });
const udon = () => nest({ width: 12.5, count: 20, seed: 21, inner: 16, outer: 70, round: true, reach: 3.4, color: "#f5ecd8", shade: "#7a5a4a", loops: ["M52 60C6 58 18 6 74 36", "M156 132C204 138 178 190 124 162"], over: [[100, 103, 66, 58, 0.2, 2.1, 5.2], [102, 100, 50, 38, -0.5, 3, 7.2], [98, 106, 56, 44, 0.6, -0.4, 3], [100, 102, 30, 21, 0.3, 0.8, 5.8]] });

export const refinedLand = {
  "Poulet": () => canvas(chicken()),
  "Filet de poulet": () => canvas(chickenBreast()),
  "Épinard": () => canvas(spinach()),
  "Chou romanesco": () => canvas(romanesco()),
  "Mûre": () => canvas(blackberries()),
  "Framboise": () => canvas(raspberries()),
  "Tagliatelle": () => canvas(tagliatelle()),
  "Pappardelle": () => canvas(pappardelle()),
  "Udon": () => canvas(udon()),
};
