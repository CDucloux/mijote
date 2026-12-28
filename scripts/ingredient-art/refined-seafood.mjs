/**
 * Dessins soignés, poissons et fruits de mer : construits d'après photo ou anatomie,
 * sur la toile de 200 de craft.mjs.
 */
import { beads, canvas, clip, fill, line, loop, mix, n, oval, place, rng, solid, spline, tones } from "./craft.mjs";

const { cos, max, min, sin, sqrt } = Math;

/** Manteau fuselé, nageoires, bras et deux longs tentacules. */
const squid = ()=>{const t=tones("#f0cfcd","#7a2f4f","#fff6ea"),M="M100 8C112 24 124 58 125 92C126 108 120 118 112 122H88C80 118 74 108 75 92C76 58 88 24 100 8Z",FL="M98 10C74 24 50 42 44 60C54 68 72 72 82 72Z",FR="M102 10C126 24 150 42 156 60C146 68 128 72 118 72Z",q=rng(8);
 const arm=(d,w,o)=>line(d,t.line,w+2)+line(d,o?t.shade:t.base,w)+line(d,t.light,w*.3,' transform="translate(-1 0)"');
 const sp=[];for(let i=0;i<46;i++){const y=22+q()*92,h=24*sqrt(min(1,(y-6)/70));sp.push([100+(q()*2-1)*h,y,q()])}
 const cl=(x,y,r)=>place(x,y,r,1,fill("M0-6C9-4 11 14 4 26C1 30-3 28-5 24C-10 12-8-4 0-6Z",t.line)+fill("M0-4C7-2 9 13 3 24C1 27-2 26-4 22C-8 12-6-2 0-4Z",t.base)+beads([[-1,3],[1,9],[-1,15],[0,21]],1.5,t.dark));
 return arm("M90 136C70 146 44 142 34 160",4.6,1)+cl(33,160,18)+arm("M110 136C132 146 156 140 166 156",4.6,1)+cl(167,156,-18)
 +arm("M88 136C76 152 62 156 60 174",7,1)+arm("M112 136C124 152 138 156 140 174",7,1)+arm("M92 138C86 158 74 168 80 188",7.4)+arm("M108 138C114 158 126 168 120 188",7.4)+arm("M97 140C96 160 90 172 95 194",7.6,1)+arm("M103 140C104 158 110 172 106 194",7.6)
 +clip(FL,fill(FL,t.base)+fill("M44 60C60 60 76 50 98 14L98 80H40Z",t.shade))+clip(FR,fill(FR,t.shade)+fill("M156 60C140 60 124 50 102 14V80H160Z",t.dark))
 +fill("M82 118H118C124 126 122 142 112 146C104 150 96 150 88 146C78 142 76 126 82 118Z",t.base)+fill("M104 118H118C124 126 122 142 112 146C106 149 101 149 97 149C108 142 110 130 104 118Z",t.shade)
 +clip(M,fill(M,t.base)+fill("M108 4C116 50 114 96 104 126H130V4Z",t.shade)+fill("M118 40C120 76 117 104 110 126H130V40Z",t.dark)+fill("M94 26C86 50 82 78 84 104C86 110 91 108 91 102C90 76 92 50 97 28Z",t.shine)+beads(sp.filter(p=>p[2]<.5),1.1,"#b0587a")+beads(sp.filter(p=>p[2]>=.5),1.8,"#c47d95"))
 +line("M80 119C90 126 110 126 120 119",t.line,2.6)+[82,118].map(x=>`<ellipse cx="${x}" cy="133" rx="6.6" ry="7.4" fill="#fdf6e6"/><ellipse cx="${x}" cy="133.5" rx="4.4" ry="5.2" fill="#2a1a2c"/><circle cx="${x-1.5}" cy="131.3" r="1.5" fill="#fff"/>`).join("")};

/** Éventail à côtes, noix et corail devant. */
const scallop = ()=>{const t=tones("#e8a07c","#7a2a2a","#ffeecb"),hx=92,hy=150,N=11,A=1.32,R=118,pt=(a,r)=>[hx+r*sin(a),hy-r*cos(a)*.98],rad=a=>R*(1-.17*(a/A)**4-.03*(a/A)**2);let O=`M${hx} ${hy}`,g="";
 const edge=i=>-A+2*A*i/N;O+=`L${pt(edge(0),rad(edge(0))).map(n).join(" ")}`;for(let i=0;i<N;i++){const m=pt((edge(i)+edge(i+1))/2,rad(edge(i))*1.13),e=pt(edge(i+1),rad(edge(i+1)));O+=`Q${m.map(n).join(" ")} ${e.map(n).join(" ")}`}O+="Z";
 for(let i=0;i<N;i++){const a=edge(i),b=edge(i+1),w=(b-a),tri=(u,v,c)=>fill(`M${hx} ${hy}L${pt(u,R*1.2).map(n).join(" ")}L${pt(v,R*1.2).map(n).join(" ")}Z`,c);g+=tri(a,b,t.base)+tri(a+w*.12,a+w*.42,t.light)+tri(b-w*.34,b,t.dark)}
 const band=(k,w,o)=>{const p=[];for(let i=0;i<=20;i++){const a=-A+2*A*i/20;p.push(pt(a,rad(a)*k))}return line(spline(p),"#a8443c",w,` opacity="${o}"`)};
 const ear=fill("M64 140L58 166H126L120 140Z",t.base)+fill("M96 140V166H126L120 140Z",t.shade)+line("M68 146L64 162M76 146L74 162M108 146L110 162M116 146L120 162",t.dark,2)+line("M58 166H126",t.dark,3);
 const w=tones("#fbeed8","#8a5a52","#ffffff"),k=tones("#f0793a","#8a1f1a","#ffe28a"),NX="M106 142C106 126 122 118 142 118S178 126 178 142V160C178 176 162 184 142 184S106 176 106 160Z",CO="M104 170C92 160 92 178 104 188C120 200 152 200 168 188C178 180 176 172 166 176C146 184 120 184 104 170Z";
 return ear+clip(O,g+band(.86,7,.32)+band(.68,5,.28)+band(.5,4,.26)+fill("M150 20C170 60 160 120 100 152L200 160V20Z","#7a2a2a",' opacity=".16"'))+`<path d="${O}" fill="none" stroke="${t.dark}" stroke-width="2.2" stroke-linejoin="round"/>`
 +`<ellipse cx="136" cy="186" rx="44" ry="8" fill="#7a2a2a" opacity=".18"/>`+clip(NX,fill(NX,w.base)+fill("M152 118H182V190H140C156 174 158 146 152 118Z",w.shade)+fill("M168 122H182V190H158C168 170 170 146 168 122Z",w.dark)+line("M116 158V174M126 162V180M137 164V182",w.shade,2))+`<ellipse cx="142" cy="138" rx="34" ry="18" fill="#fffaf0"/><ellipse cx="142" cy="138" rx="25" ry="12" fill="none" stroke="${w.shade}" stroke-width="1.8"/><ellipse cx="142" cy="138" rx="14" ry="6.5" fill="none" stroke="${w.shade}" stroke-width="1.6"/>`
 +clip(CO,fill(CO,k.base)+fill("M100 184C124 196 150 192 178 176V204H96Z",k.dark)+line("M103 174C116 184 134 188 150 186",k.light,3.4))};

/** Crevette cuite : dos en arc, anneaux qui se chevauchent, longues antennes. */
const shrimp = (t = tones("#ee6a3a", "#7a1a22", "#ffe0a0"), stripe = "#c23a2c") => {
  const C = [[150, 52], [130, 68], [104, 84], [80, 106], [70, 134], [80, 160], [104, 172], [126, 162]], W = [6, 18, 24, 25, 23, 19, 14, 9];
  const steps = 28, at = (list, u) => { const k = u * (list.length - 1), i = min(list.length - 2, Math.floor(k)), f = k - i, s = f * f * (3 - 2 * f); return Array.isArray(list[0]) ? [0, 1].map(j => { const a = list[Math.max(0, i - 1)][j], b = list[i][j], c = list[i + 1][j], d = list[min(list.length - 1, i + 2)][j]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3); }) : list[i] + (list[i + 1] - list[i]) * s; };
  const side = (u, k) => { const a = at(C, Math.max(0, u - 0.01)), b = at(C, min(1, u + 0.01)), p = at(C, u), l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = at(W, u) * k; return [p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w]; };
  const run = (from, to, k) => Array.from({ length: steps + 1 }, (_, i) => side(from + (to - from) * i / steps, k)).filter((_, i) => i % 4 === 0);
  const band = (from, to, k0, k1) => spline(run(from, to, k0)) + spline(run(to, from, k1)).replace("M", "L") + "Z";
  const ring = (from, to) => { const d = `${spline(run(from, to, 1.03))}Q${side(to + 0.035, 0).map(n).join(" ")} ${side(to - 0.015, -1).map(n).join(" ")}${spline(run(to - 0.015, from, -1)).replace("M", "L")}Z`;
    return `<path d="${d}" fill="${t.base}" stroke="${t.line}" stroke-width="2"/>` + clip(d, fill(band(from - 0.05, to + 0.05, -0.15, -1.1), t.dark) + fill(band(from - 0.05, to + 0.05, 0.05, -0.5), t.shade) + fill(band(from + 0.018, to - 0.02, 0.82, 0.5), t.light) + line(spline([1.05, 0.5, 0, -0.5, -1].map(k => side(to - 0.012 - k * k * 0.01, k))), stripe, 4.4)); };
  const cuts = [0.36, 0.48, 0.6, 0.71, 0.81, 0.91, 1];
  const feelers = line("M146 50C176 34 186 12 150 6C120 2 92 10 74 22M150 54C186 52 196 84 176 104", t.shade, 2.2);
  const legs = [[118, 104, 150, 112, 164, 128], [112, 110, 140, 122, 150, 142], [106, 116, 130, 130, 134, 150], [128, 96, 158, 98, 176, 112]].map(([a, b, c, d, e, f]) => line(`M${a} ${b}L${c} ${d}L${e} ${f}`, t.dark, 3.4) + line(`M${a} ${b}L${c} ${d}L${e} ${f}`, t.light, 1.2)).join("");
  const paddles = [[98, 118, -58], [94, 128, -72], [94, 138, -86], [98, 148, -102]].map(([x, y, a]) => place(x, y, a, 1, fill("M-5 0C-7 12-4 22 1 26C6 20 7 10 5 0Z", t.dark) + line("M0 3V20", t.light, 1.4))).join("");
  const fan = [[-128, "dark"], [-92, "shade"], [-110, "base"]].map(([a, k]) => place(124, 163, a + 180, 1, fill("M-5 0C-13-14-11-34 0-44C11-34 13-14 5 0Z", t[k]) + line("M0-4V-36", t.line, 1.5) + line("M-5-10C-8-20-6-30-2-36", t.light, 1.8))).join("");
  const head = `${spline(run(0.02, 0.36, 1.03))}Q${side(0.4, 0).map(n).join(" ")} ${side(0.34, -1).map(n).join(" ")}${spline(run(0.34, 0.02, -1)).replace("M", "L")}Z`;
  return feelers + legs + paddles + fan + cuts.slice(1).map((to, i) => [cuts[i], to]).reverse().map(([a, b]) => ring(a, b)).join("")
    + fill("M160 38L128 56L138 66Z", t.dark) + `<path d="${head}" fill="${t.base}" stroke="${t.line}" stroke-width="2"/>` + clip(head, fill(band(-0.02 + 0.02, 0.4, -0.1, -1.1), t.dark) + fill(band(0, 0.4, 0.1, -0.45), t.shade) + fill(band(0.08, 0.3, 0.8, 0.45), t.light) + beads([[112, 86], [120, 80], [104, 92], [116, 92]], 1.2, t.dark))
    + oval(141, 63, 5.4, 5, "#fdf0d8") + oval(141.5, 62.5, 4, 3.9, "#2a1420") + oval(140, 61, 1.3, 1.2, "#ffffff");
};

/** Seiche : manteau large et zébré, nageoire ondulée tout autour, bras courts serrés. */
const cuttlefish = () => {
  const t = tones("#b98a6c", "#432338", "#ffe6c4"), pale = tones("#ecd6c4", "#8a5a52", "#ffffff"), side = [[0, -86], [26, -80], [42, -62], [50, -36], [52, -8], [46, 18], [30, 34]];
  const skirt = [...side.map(([x, y], i) => [x + (i % 2 ? 9 : 4), y]), ...side.slice(1).reverse().map(([x, y], i) => [-x - (i % 2 ? 9 : 4), y])];
  const mantle = "M0-84C24-82 40-50 41-14C42 14 28 34 0 36C-28 34-42 14-41-14C-40-50-24-82 0-84Z";
  const stripes = [-68, -56, -43, -30, -17, -4, 9, 21].map((y, i) => { const w = 40 * sqrt(max(0.1, 1 - ((y + 20) / 62) ** 2)), k = i % 2 ? 5 : -4; return line(`M${n(-w)} ${y + 6}C${n(-w * 0.6)} ${y - 5} ${n(-w * 0.35)} ${y + 7} ${-3 + k} ${y}`, t.dark, 4.6) + line(`M${4 + k} ${y + 2}C${n(w * 0.4)} ${y - 7} ${n(w * 0.65)} ${y + 6} ${n(w)} ${y + 3}`, i % 2 ? t.dark : t.line, 4); }).join("");
  const arm = (x, a, k) => place(x, 58, a, k, fill("M-6.5 0C-7 16-5 30 2 44C4 48 8 46 7 42C4 30 7 14 6.5 0Z", t.line) + fill("M-4.8 0C-5 16-3 28 3 41C4 43 6 43 5.5 41C2 28 4 14 4.5 0Z", x % 2 ? t.base : mix(t.base, t.light, 0.6)));
  const whip = (d, x, y, a) => line(d, pale.line, 6.4) + line(d, pale.base, 4) + place(x, y, a, 1, fill("M-5-6C-9 6-7 18 0 22C7 18 9 6 5-6Z", pale.line) + fill("M-3-4C-6 6-5 15 0 19C5 15 6 6 3-4Z", pale.base) + beads([[0, 3], [-2, 8], [2, 9], [0, 14]], 0.9, pale.line));
  return place(100, 100, 14, 0.96, whip("M-10 62C-30 74-50 70-56 88", -57, 92, 14) + whip("M10 62C32 72 50 66 58 82", 59, 86, -16)
    + solid(loop(skirt), pale, side.slice(1).map(([x, y]) => line(`M${x} ${y}L${x + 14} ${y - 3}M${-x} ${y}L${-x - 14} ${y - 3}`, pale.shade, 3)).join("")) + arm(-15, 16, 0.92) + arm(15, -26, 0.92) + arm(-10, 8, 1) + arm(9, -14, 1) + arm(-5, 3, 1.08) + arm(4, -8, 1.08)
    + solid("M-22 34C-30 46-24 62-14 66C-6 70 6 70 14 66C24 62 30 46 22 34C10 28-10 28-22 34Z", t, fill("M4 26C10 44 4 58-6 72H40V26Z", t.shade))
    + solid(mantle, t, fill("M12-90C30-50 26 10-20 40H60V-90Z", t.shade) + stripes + fill("M-22-54C-30-34-32-14-28 2C-24-14-20-34-12-56C-13-64-20-62-22-54Z", t.light, ' opacity=".7"'))
    + [-21, 21].map(x => oval(x, 49, 8, 7.4, t.line) + oval(x, 48.5, 6.4, 5.8, "#f6e6b8") + line(`M${x - 3.5} 47.5Q${x - 1.8} 51 ${x} 48.5Q${x + 1.8} 51 ${x + 3.5} 47.5`, "#1f1420", 2.6)).join(""));
};

const GREY = tones("#c3ae98", "#4a3438", "#fff4dc");

export const refinedSeafood = {
  "Seiche": () => canvas(cuttlefish()),
  "Calamar": () => canvas(squid()),
  "Noix de Saint Jacques": () => canvas(scallop()),
  "Crevette": () => canvas(shrimp()),
  "Crevette Grise": () => canvas(place(66, 72, -8, 0.78, place(-100, -96, 0, 1, shrimp(GREY, "#7d6a5c"))) + place(136, 132, 16, 0.78, place(-100, -96, 0, 1, shrimp(GREY, "#7d6a5c")))),
};
