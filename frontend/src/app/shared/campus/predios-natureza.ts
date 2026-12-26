import {
  Paleta, Predio, P3, Pt, U, iso, f1, shade, box, blocos, folha, riscos, pontos, pontosTela, retX, retY, gradV, gradCil, gradEsf, gradLuz, clarao, lateral, cupula, esfera, elipseChao, aleatorio, acasoEm, sombraBloco,
  vaso, tom, tubo, nervuras, OURO, paredes, nicho, vidraca, letreiro, pilares, vaos, porta, escada, marquise, cornija, friso, lajeAberta, cantaria, quinas, terraco, arCondicionado, exaustor, solares, arandela
} from './motor';

// Prédios de Ciências da Natureza: a estufa vitoriana, o prédio de Química e o laboratório de Física.

// ───── estufa ─────

const vidroE = (P: Paleta) => tom(P, '#A4E5CA', '#7FD6AE');
export const ferroE = (P: Paleta) => tom(P, '#2F7D55', '#BFE8D4');
const pedraE = (P: Paleta) => tom(P, '#ECE6DA', '#6F789E');

export interface Estufa { x: number; y: number; w: number; d: number; }
const ZB = .22;
export const centroEstufa = (e: Estufa) => ({ x0: e.x + e.w / 2 - .9, x1: e.x + e.w / 2 + .9, y0: e.y + e.d / 2 - .9, y1: e.y + e.d / 2 + .9 });
const ala = (e: Estufa, lado: 0 | 1) => { const c = centroEstufa(e); return { x0: lado ? c.x1 : e.x, x1: lado ? e.x + e.w : c.x0, y0: e.y + e.d / 2 - .7, y1: e.y + e.d / 2 + .7 }; };

export function estufaBase(e: Estufa, P: Paleta): string {
  const c = centroEstufa(e), pe = pedraE(P), ym = e.y + e.d / 2, xm = e.x + e.w / 2, xa = e.x - .08, X = e.x + e.w + .08, Y = ym + .82, l: P3[][] = [], z = ZB + .001, wt = (e.w - 1.8) / 2 - .2;
  let o = sombraBloco(P, e.x, ym - .7, e.w, 1.4, 1.5) + sombraBloco(P, c.x0, c.y0, 1.8, 1.8, 2.7) + box(c.x0 - .08, c.y0 - .08, 0, 1.96, .16, ZB, pe) + box(xa, ym - .82, 0, X - xa, 1.64, ZB, pe) + cantaria('y', Y + .001, xa, X, 0, ZB, pe, .11, .42) + cantaria('x', X + .001, ym - .82, Y, 0, ZB, pe, .11, .42);
  o += box(c.x0 - .08, Y, 0, 1.96, .16, ZB, pe) + cantaria('y', Y + .161, c.x0 - .08, c.x1 + .08, 0, ZB, pe, .11, .42);
  for (let k = 1; k < 13; k++) l.push([[e.x + (e.w * k) / 13, ym - .7, z], [e.x + (e.w * k) / 13, ym + .7, z]]);
  for (const v of [-.35, 0, .35]) l.push([[e.x, ym + v, z], [e.x + e.w, ym + v, z]]);
  const terra = (x: number, y: number): [number, number, number, number, number, number] => [x, y, ZB, wt, .32, .12];
  return o + riscos(l, shade(pe, .88), .6) + blocos([terra(e.x + .1, ym - .64), terra(c.x1 + .1, ym - .64), terra(e.x + .1, ym + .3), terra(c.x1 + .1, ym + .3)], P.terra, { l: P.madeira, r: shade(P.madeira, .8) }) + escada(xm - .45, Y + .16, .9, .3, ZB, 2, pe, 'y');
}

/** Leque de folhas arqueadas: as de trás escuras, as da frente claras. */
export function folhagem(cx: number, cy: number, n: number, comp: number, larg: number, cai: number, P: Paleta, rnd: () => number): string {
  let tras = '', frente = '', fio = '';
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + rnd() * .4, L = comp * (.84 + rnd() * .3), dx = Math.cos(a) * L, dy = Math.sin(a) * L * .42 + cai * L, mx = dx * .52, my = dy * .5 - L * .44, h = Math.hypot(dx, dy) || 1, px = (-dy / h) * larg, py = (dx / h) * larg, i = `M${f1(cx)},${f1(cy)}`, t = `${f1(cx + dx)},${f1(cy + dy)}`;
    const d = `${i}Q${f1(cx + mx + px)},${f1(cy + my + py)} ${t}Q${f1(cx + mx - px)},${f1(cy + my - py)} ${f1(cx)},${f1(cy)}z`;
    if (Math.sin(a) < 0) tras += d; else frente += d;
    fio += `${i}Q${f1(cx + mx)},${f1(cy + my)} ${t}`;
  }
  return `<path d="${tras}" fill="${shade(P.arvore, .74)}"/><path d="${frente}" fill="${P.arvore}"/><path d="${fio}" fill="none" stroke="${P.arvoreLuz}" stroke-width=".7" opacity=".75"/>`;
}
export function palmeira(x: number, y: number, z: number, alt: number, comp: number, P: Paleta, curva = 2.4): string {
  const b = iso(x, y, z), t = iso(x, y, z + alt), rnd = acasoEm(x, y + alt), aneis = [.2, .36, .52, .68, .84].map(k => { const u = 1 - k, px = u * u * b[0] + 2 * u * k * (b[0] + curva) + k * k * t[0], py = b[1] + (t[1] - b[1]) * k; return `M${f1(px - 1.1)},${f1(py)}h2.2`; }).join('');
  return `<path d="M${f1(b[0])},${f1(b[1])}Q${f1(b[0] + curva)},${f1((b[1] + t[1]) / 2)} ${f1(t[0])},${f1(t[1])}" fill="none" stroke="${P.tronco}" stroke-width="2.7" stroke-linecap="round"/><path d="${aneis}" stroke="${shade(P.tronco, .68)}" stroke-width=".8"/>` + folhagem(t[0], t[1], 9, comp, comp * .15, .16, P, rnd);
}

export function estufaPlantas(e: Estufa, P: Paleta): string {
  const c = centroEstufa(e), xm = e.x + e.w / 2, ym = e.y + e.d / 2, rnd = acasoEm(e.x, e.y), wt = (e.w - 1.8) / 2 - .2, z = ZB + .12, cores = ['#F08DB0', '#F2C14E', '#FFFFFF', '#E5484D'];
  const canteiro = (x: number, y: number) => {
    const folhas: P3[] = [], luz: P3[] = [], fl = cores.map(() => [] as P3[]);
    for (let i = 0; i < 6; i++) { const u = x + .08 + (i * (wt - .16)) / 5, v = y + .1 + rnd() * .14; folhas.push([u, v, z + .06]); luz.push([u - .03, v, z + .11]); fl[i % 4].push([u, v, z + .17 + rnd() * .06]); }
    return pontos(folhas, shade(P.arvore, .8), 6.4) + pontos(luz, P.arvoreLuz, 3.6) + fl.map((l, i) => pontos(l, cores[i], 2.6)).join('');
  };
  const banana = (x: number, y: number, s: number) => { const g = iso(x, y, z), t = iso(x, y, z + .4 * s); return `<path d="M${f1(g[0])},${f1(g[1])}V${f1(t[1])}" stroke="${shade(P.arvoreLuz, .82)}" stroke-width="2.6" stroke-linecap="round"/>` + folhagem(t[0], t[1], 6, 13 * s, 3.4 * s, -.16, P, rnd); };
  let o = canteiro(e.x + .1, ym - .64) + canteiro(c.x1 + .1, ym - .64) + banana(e.x + .36, ym - .46, 1) + banana(c.x1 + .5, ym - .46, 1.05);
  // vaso redondo no meio, com as palmeiras e samambaias
  o += lateral(xm, ym, ZB, .2, .44, pedraE(P)) + elipseChao(xm, ym, ZB + .2, .44, shade(pedraE(P), 1.06)) + elipseChao(xm, ym, ZB + .2, .37, P.terra) + palmeira(xm - .12, ym - .1, ZB + .2, 1.32, 15, P) + palmeira(xm + .16, ym + .08, ZB + .2, .84, 11, P, -2);
  const s = iso(xm - .04, ym + .24, ZB + .24);
  o += folhagem(s[0], s[1], 8, 9, 1.5, .1, P, rnd) + pontos([[xm - .26, ym + .22, ZB + .3], [xm + .05, ym + .34, ZB + .28], [xm + .3, ym + .16, ZB + .3]], '#F08DB0', 3);
  return o + canteiro(e.x + .1, ym + .3) + canteiro(c.x1 + .1, ym + .3) + banana(c.x0 - .3, ym + .42, .8) + banana(c.x1 + .95, ym + .42, .74);
}

function alaVidro(a: { x0: number; x1: number; y0: number; y1: number }, P: Paleta, ponta: boolean): string {
  const hw = .95, r = (a.y1 - a.y0) / 2, yc = (a.y0 + a.y1) / 2, zt = ZB + hw, v = vidroE(P), q = ferroE(P), op = ` fill-opacity="${P.noite ? .5 : .44}"`, n = 12, perfil: [number, number][] = [], np = Math.max(3, Math.round((a.x1 - a.x0) / .3)), xs = Array.from({ length: np + 1 }, (_, i) => a.x0 + (i * (a.x1 - a.x0)) / np);
  for (let k = 0; k <= n; k++) { const t = Math.PI - (k / n) * Math.PI; perfil.push([yc + Math.cos(t) * r, zt + Math.sin(t) * r]); }
  const faixa = (i: number, j: number): P3[] => [...perfil.slice(i, j + 1).map(([y, z]) => [a.x0, y, z] as P3), ...perfil.slice(i, j + 1).reverse().map(([y, z]) => [a.x1, y, z] as P3)], fio = (i: number): P3[] => [[a.x0, perfil[i][0], perfil[i][1]], [a.x1, perfil[i][0], perfil[i][1]]];
  // o lado de lá, visto através do vidro
  let o = riscos([...xs.map(x => [[x, a.y0, ZB], [x, a.y0, zt], ...perfil.slice(0, 6).map(([y, z]) => [x, y, z] as P3)] as P3[]), [[a.x0, a.y0, zt], [a.x1, a.y0, zt]]], q, .6, ' opacity=".35"');
  o += folha([retY(a.y1, a.x0, a.x1, ZB, zt)], gradV(shade(v, 1.16), shade(v, .92)), op);
  o += ([[0, 3, .8], [3, 6, .95], [6, 9, 1.12], [9, 12, 1.03]] as [number, number, number][]).map(([i, j, l]) => folha([faixa(i, j)], shade(v, l), op)).join('');
  if (!P.noite) o += folha([faixa(8, 9)], '#FFFFFF', ' opacity=".34"') + folha([.12, .55].map(k => { const u = a.x0 + (a.x1 - a.x0) * k; return [[u, a.y1, ZB], [u + .12, a.y1, ZB], [u + .42, a.y1, zt], [u + .3, a.y1, zt]] as P3[]; }), '#FFFFFF', ' opacity=".24"');
  if (ponta) {
    const X = a.x1 + .003, leque: P3[][] = [], meio: P3[] = [];
    for (let k = 1; k < 6; k++) { const t = (k / 6) * Math.PI; leque.push([[X, yc + Math.cos(t) * r * .42, zt + Math.sin(t) * r * .42], [X, yc + Math.cos(t) * r, zt + Math.sin(t) * r]]); }
    for (let k = 0; k <= 10; k++) { const t = (k / 10) * Math.PI; meio.push([X, yc + Math.cos(t) * r * .42, zt + Math.sin(t) * r * .42]); }
    o += folha([[[a.x1, a.y0, ZB], ...perfil.map(([y, z]) => [a.x1, y, z] as P3), [a.x1, a.y1, ZB]]], gradV(shade(v, .95), shade(v, .74)), op) + riscos([...leque, meio, ...[1, 2, 3, 4].map(k => { const y = a.y0 + (k * (a.y1 - a.y0)) / 5; return [[X, y, ZB], [X, y, zt]] as P3[]; }), [[X, a.y0, ZB + .5], [X, a.y1, ZB + .5]]], shade(q, .84), .8);
    o += riscos([[[X, a.y0, zt], [X, a.y1, zt]], [[X, a.y0, ZB], ...perfil.map(([y, z]) => [X, y, z] as P3), [X, a.y1, ZB]]], shade(q, .84), 1.7, ' stroke-linejoin="round"');
  }
  o += riscos([...xs.map(x => [[x, a.y1 + .002, ZB], [x, a.y1 + .002, zt], ...perfil.slice(5).reverse().map(([y, z]) => [x, y, z] as P3)] as P3[]), [[a.x0, a.y1 + .002, ZB + .5], [a.x1, a.y1 + .002, ZB + .5]], fio(10), fio(8)], q, .85);
  // básculas abertas para o vento entrar
  const b0 = perfil[8], b1 = perfil[10], basc = [.5, 2.5].filter(k => k < np - .4).map(k => { const u = a.x0 + ((a.x1 - a.x0) * k) / np, w = (a.x1 - a.x0) / np; return [[u, b0[0], b0[1]], [u + w, b0[0], b0[1]], [u + w, b1[0] + .1, b1[1] + .12], [u, b1[0] + .1, b1[1] + .12]] as P3[]; });
  o += folha(basc, tom(P, '#E4F8EF', '#A9EBCB'), ' fill-opacity=".85"') + riscos(basc.map(p => [...p, p[0]]), q, .8);
  // calha, cumeeira e a renda de ferro no alto
  o += riscos([[[a.x0, a.y1 + .02, zt], [a.x1, a.y1 + .02, zt]]], shade(q, .8), 2.6) + riscos([[[a.x0, a.y1 + .02, zt + .02], [a.x1, a.y1 + .02, zt + .02]]], shade(q, 1.25), .8) + riscos([[[a.x0, yc, zt + r], [a.x1, yc, zt + r]]], q, 1.8);
  const m = Math.round((a.x1 - a.x0) / .13), renda = Array.from({ length: m }, (_, i) => a.x0 + ((i + .5) * (a.x1 - a.x0)) / m);
  return o + riscos(renda.map(x => [[x, yc, zt + r], [x, yc, zt + r + .1]]), q, .8) + pontos(renda.map(x => [x, yc, zt + r + .12] as P3), q, 1.7);
}
export const estufaAlas = (e: Estufa, P: Paleta) => alaVidro(ala(e, 0), P, false) + alaVidro(ala(e, 1), P, true);

export function estufaPavilhao(e: Estufa, P: Paleta): string {
  const c = centroEstufa(e), v = vidroE(P), q = ferroE(P), h = 1.55, zt = ZB + h, xm = (c.x0 + c.x1) / 2, X = c.x1, Y = c.y1, op = ` fill-opacity="${P.noite ? .5 : .44}"`, ly: P3[][] = [], lx: P3[][] = [], za = zt - .62;
  const arco = (a: number, b: number, p: (u: number, z: number) => P3): P3[][] => { const m = (a + b) / 2, r = (b - a) / 2 - .03; return [Array.from({ length: 11 }, (_, k) => { const t = Math.PI - (k / 10) * Math.PI; return p(m + Math.cos(t) * r, za + Math.sin(t) * r); }), ...[.32, .5, .68].map(k => { const t = Math.PI * k; return [p(m, za), p(m + Math.cos(t) * r, za + Math.sin(t) * r)]; }), [p(a, za), p(b, za)], [p(m, ZB), p(m, za)], [p(a, ZB + .48), p(b, ZB + .48)]]; };
  for (let k = 0; k < 3; k++) { ly.push(...arco(c.x0 + k * .6, c.x0 + (k + 1) * .6, (u, z) => [u, Y + .002, z])); lx.push(...arco(c.y0 + k * .6, c.y0 + (k + 1) * .6, (u, z) => [X + .002, u, z])); }
  let o = folha([retY(Y, c.x0, X, ZB, zt)], gradV(shade(v, 1.14), shade(v, .92)), op) + folha([retX(X, c.y0, Y, ZB, zt)], gradV(shade(v, .96), shade(v, .76)), op);
  if (!P.noite) o += folha([.16, 1.24].map(k => [[c.x0 + k, Y, ZB], [c.x0 + k + .13, Y, ZB], [c.x0 + k + .4, Y, zt], [c.x0 + k + .27, Y, zt]] as P3[]), '#FFFFFF', ' opacity=".26"') + folha([[[X, c.y0 + 1.3, ZB], [X, c.y0 + 1.14, ZB], [X, c.y0 + .8, zt], [X, c.y0 + .96, zt]]], '#FFFFFF', ' opacity=".2"');
  o += riscos(lx, shade(q, .82), .85) + riscos(ly, q, .85) + friso(c.x0, c.y0, 1.8, 1.8, ZB, .13, .02, q, false) + blocos([0, 1, 2, 3].map(k => [X - .02, c.y0 + k * .6 - (k === 3 ? .07 : k ? .035 : 0), ZB, .05, .07, h]), q) + blocos([0, 1, 2, 3].map(k => [c.x0 + k * .6 - (k === 3 ? .07 : k ? .035 : 0), Y - .02, ZB, .07, .05, h]), q);
  // porta de vidro com um frontãozinho de ferro
  const alto = [[xm - .36, Y + .05, ZB + .98], [xm + .36, Y + .05, ZB + .98], [xm, Y + .05, ZB + 1.16]] as P3[];
  o += porta('y', Y + .03, xm, .56, ZB, .92, P, { vidro: true, moldura: shade(q, 1.1), parede: q, prof: .04 }) + folha([alto], shade(q, .92)) + riscos([[...alto, alto[0]]], shade(q, 1.3), 1);
  o += cornija(c.x0, c.y0, 1.8, 1.8, zt, q, { alt: .1, sai: .09, dentes: true, topo: shade(q, 1.05) }) + letreiro('y', Y + .03, xm - .84, xm + .84, zt - .38, zt - .05, P, { cor: P.cn, texto: 'ESTUFA', tam: 6.2, espaco: 1.2, esp: .06 });
  for (const [x, y] of [[c.x0, Y], [X, c.y0], [X, Y]]) { const g = iso(x, y, zt + .1); o += `<path d="M${f1(g[0])},${f1(g[1])}v-6" stroke="${q}" stroke-width="2.2"/>` + esfera(x, y, zt + .42, 2.3, OURO); }
  return o + vaso(xm - .66, Y + .3, 0, P, 1.1, '#F08DB0') + vaso(xm + .66, Y + .3, 0, P, 1.1, '#F08DB0');
}

export function estufaCupula(e: Estufa, P: Paleta): string {
  const c = centroEstufa(e), xm = (c.x0 + c.x1) / 2, ym = (c.y0 + c.y1) / 2, z = ZB + 1.65, zc = z + .2, r = .84, v = vidroE(P), q = ferroE(P), t = iso(xm, ym, zc), rx = r * U * 1.2247, janelas: P3[][] = [];
  for (let k = 0; k < 9; k++) { const a = -.72 + (k * (Math.PI + .02)) / 9 + .02, p = (d: number, h: number): P3 => [xm + Math.cos(a + d) * (r + .045), ym + Math.sin(a + d) * (r + .045), z + h]; janelas.push([p(0, .05), p(.24, .05), p(.24, .15), p(0, .15)]); }
  let o = lateral(xm, ym, z, .2, r + .04, q) + folha(janelas, P.noite ? '#FFE3A0' : shade(v, 1.1)) + elipseChao(xm, ym, zc, r + .07, shade(q, 1.08)) + elipseChao(xm, ym, zc, r, P.noite ? '#FFE3A0' : shade(v, .8), ' opacity=".8"');
  o += cupula(xm, ym, zc, r, shade(v, 1.04)).replace('<path ', `<path fill-opacity="${P.noite ? .7 : .66}" `) + nervuras(xm, ym, zc, r, 14, q, 1, [.36, .7], true);
  o += `<path d="M${f1(t[0] - rx * .8)},${f1(t[1] - rx * .3)}Q${f1(t[0] - rx * .72)},${f1(t[1] - rx * .72)} ${f1(t[0] - rx * .3)},${f1(t[1] - rx * .86)}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="${P.noite ? .3 : .75}"/>`;
  // lanternim com ventilação e a ponta dourada
  const zl = zc + r * 1.06, g = iso(xm, ym, zl + .52);
  return o + lateral(xm, ym, zl, .2, .17, shade(q, 1.05)) + riscos([-.09, -.03, .03, .09].map(k => [[xm + k, ym + .16 - Math.abs(k) * .5, zl + .03], [xm + k, ym + .16 - Math.abs(k) * .5, zl + .17]]), shade(q, .6), .7) + elipseChao(xm, ym, zl + .2, .22, q) + cupula(xm, ym, zl + .2, .18, P.cn) + `<path d="M${f1(g[0])},${f1(g[1] + 4)}v-8" stroke="${OURO}" stroke-width="1.4" stroke-linecap="round"/>` + esfera(xm, ym, zl + .56, 1.9, OURO);
}

/** De noite, a luz quente de dentro atravessa o vidro; de dia ficam duas arandelas na porta. */
export function estufaLuzes(e: Estufa, P: Paleta): string {
  const c = centroEstufa(e), xm = e.x + e.w / 2, ym = e.y + e.d / 2;
  return (P.noite ? clarao(xm, ym, 1.1, 78, 40, '#FFE3A0', .34) + clarao(xm, ym, 2.4, 36, 30, '#FFF1B8', .4) : '') + arandela('y', c.y1 + .04, xm - .44, ZB + .7, P) + arandela('y', c.y1 + .04, xm + .44, ZB + .7, P);
}

// ───── química ─────

const paredeQ = (P: Paleta) => tom(P, '#EFF6F2', P.parede);
const LIQUIDOS = ['#2FD08E', '#3FA9E0', '#F2B63E', '#E8607F', '#8E6BFF'];

/** Vidraria numa prateleira: erlenmeyer, balão, tubos na estante e béquer, com vidro claro e líquido colorido no fundo. */
export function vidrarias(Y: number, x0: number, x1: number, z: number, P: Paleta, semente: number): string {
  const rnd = aleatorio(semente), liq = LIQUIDOS.map(() => ''), n = Math.max(1, Math.floor((x1 - x0) / .31));
  let vidro = '', brilho = '', ferro = '';
  for (let i = 0; i < n; i++) {
    const g = iso(x0 + ((i + .5) * (x1 - x0)) / n, Y, z), x = g[0], y = g[1], k = Math.floor(rnd() * 5), tipo = (i + semente) % 4, m = (d: number, e: number) => `M${f1(x + d)},${f1(y + e)}`;
    if (tipo === 0) { vidro += `${m(-.8, -6.6)}h1.6v2.2l1.8,3.6q.1,1 -2.6,1t-2.6,-1l1.8,-3.6z`; liq[k] += `${m(-1.6, -2.8)}h3.2l1,2q.1,1 -2.6,1t-2.6,-1z`; brilho += `${m(-.9, -3.4)}l-.9,1.9`; }
    else if (tipo === 1) { vidro += `${m(-.7, -6.8)}h1.4v2.2a2.4,2.4 0 1 1 -1.4,0z`; liq[k] += `${m(-2.3, -2)}h4.6a2.4,2.3 0 0 1 -4.6,0z`; brilho += `${m(-1.3, -3)}q-.5,.5 -.4,1`; }
    else if (tipo === 2) { for (const [j, d] of [-1.8, 0, 1.8].entries()) { vidro += `${m(d - .55, -5.4 + d * .3)}h1.1v4.4q-.55,.8 -1.1,0z`; liq[(k + j) % 5] += `${m(d - .55, -2.9 + d * .3 - (j % 2))}h1.1v${f1(1.9 + (j % 2))}q-.55,.8 -1.1,0z`; } ferro += `${m(-2.8, -3.7)}l5.6,1.7${m(-2.8, -.9)}l5.6,1.7`; }
    else { vidro += `${m(-1.8, -4.4)}h3.6v3.9q0,.8 -1.8,.8t-1.8,-.8z`; liq[k] += `${m(-1.8, -2.6)}h3.6v2.1q0,.8 -1.8,.8t-1.8,-.8z`; brilho += `${m(-1.1, -3.8)}v2.6`; }
  }
  return `<path d="${vidro}" fill="#FFFFFF" fill-opacity=".75" stroke="${tom(P, '#7FA9A0', '#A9C9C0')}" stroke-width=".5"/>` + liq.map((d, i) => (d ? `<path d="${d}" fill="${LIQUIDOS[i]}"/>` : '')).join('') + (ferro ? `<path d="${ferro}" stroke="${tom(P, '#A9764C', '#6E4C3A')}" stroke-width=".9"/>` : '') + (brilho ? `<path d="${brilho}" stroke="#FFFFFF" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".9"/>` : '');
}

export function quimicaAndar(b: Predio, i: number, P: Paleta): string {
  const z = b.z0 + i * b.h, X = b.x + b.w, Y = b.y + b.d, par = paredeQ(P), v = P.cn, xm = b.x + b.w / 2, m = tom(P, '#FFFFFF', '#8E97C6'), v0 = z + .22, v1 = z + b.h - .2, vitrines = i ? [[b.x + .18, X - .18]] : [[b.x + .18, xm - .5], [xm + .5, X - .18]];
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, par) + (i ? '' : friso(b.x, b.y, b.w, b.d, z, .1, .03, shade(P.concreto, .92), false));
  vitrines.forEach(([a, c], k) => {
    const zi = v0 + .12, meio = zi + (v1 - zi) * .52;
    o += nicho('y', Y + .002, [a, c, v0, v1], P, { prof: .12, parede: par, fundo: tom(P, '#D3EAE0', '#FFE9A8'), moldura: v, larg: .05, piso: tom(P, '#BFD8CD', '#7FA897') });
    // bancada embaixo e prateleira no meio
    o += folha([retY(Y + .003, a + .12, c, zi, zi + .13)], tom(P, '#8FB5A6', '#4C7468')) + folha([retY(Y + .003, a + .12, c, zi + .13, zi + .16), retY(Y + .003, a + .12, c, meio, meio + .03)], tom(P, '#FFFFFF', '#CFE3DA')) + vidrarias(Y + .003, a + .18, c - .04, zi + .16, P, 11 + i * 5 + k * 3) + vidrarias(Y + .003, a + .18, c - .04, meio + .03, P, 23 + i * 7 + k * 3);
    o += vidraca('y', Y + .004, [a, c, v0, v1], P, Math.max(2, Math.round((c - a) / .5)), '#FFFFFF');
  });
  o += vaos('x', X + .003, [[b.y + .24, b.y + .56, z + .34, z + .96], [Y - .56, Y - .24, z + .34, z + .96]], P, { parede: par, moldura: m, caixilho: 'cruz', semente: i + 4 }) + pilares('x', X, [b.y + .07, Y - .07], z, z + b.h, .13, .035, v, { estrias: false }) + pilares('y', Y, [b.x + .07, X - .07], z, z + b.h, .13, .035, v, { estrias: false });
  if (i) return o + friso(b.x, b.y, b.w, b.d, z - .03, .1, .05, v);
  return o + escada(xm - .46, Y + .14, .92, .3, z, 3, shade(P.concreto, 1.04), 'y') + porta('y', Y + .004, xm, .64, z, .94, P, { vidro: true, moldura: v, parede: par, folhas: 2 }) + marquise('y', Y, xm - .56, xm + .56, z + 1.03, .4, v, .08);
}

export function quimicaCobertura(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h, Y = b.y + b.d, X = b.x + b.w, v = P.cn, cano = (d: number, c: string) => tubo([[X - .4, b.y + d + .3, z + .3], [X + .07, b.y + d, z + .46], [X + .07, b.y + d, z + .2], [X + .07, b.y + d, .34]], c, 2.4);
  return cornija(b.x, b.y, b.w, b.d, z, paredeQ(P), { alt: .08, sai: .07 }) + terraco(b.x - .04, b.y - .04, b.w + .08, b.d + .08, z + .08, P, v, { alt: .34 }) + letreiro('y', Y + .04, b.x + .2, X - .2, z + .04, z + .5, P, { cor: shade(v, .78), texto: 'QUÍMICA', tam: 7.2, espaco: 1.1, esp: .07 }) +
    cano(.1, '#E8607F') + cano(.18, '#F2B63E') + exaustor(b.x + .3, b.y + .3, z + .1, P, 1.3) + exaustor(X - .3, b.y + .3, z + .1, P, 1.1);
}

export function quimicaHexagono(b: Predio, n: number, P: Paleta): string {
  const X = b.x + b.w, yc = b.y + b.d / 2, zc = b.z0 + (n - .5) * b.h + .03, r = .38, cor = tom(P, P.cn, '#4BE3A0'), hex = (R: number, x: number): P3[] => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3; return [x, yc + Math.cos(a) * R, zc + Math.sin(a) * R] as P3; }), roda = (R: number, x: number): P3[] => Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return [x, yc + Math.cos(a) * R, zc + Math.sin(a) * R] as P3; });
  const fora = hex(r + .1, X + .05), nos = hex(r, X + .06), c = iso(X, yc, zc);
  let o = (P.noite ? `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="24" ry="28" fill="${gradLuz('#4BE3A0', .5)}"/>` : '') + folha([hex(r + .1, X + .004).map(p => [p[0], p[1] - .04, (p[2] ?? 0) - .05] as P3)], 'rgba(16,26,70,.24)') + folha([fora], tom(P, '#FFFFFF', '#173A33')) + riscos([[...fora, fora[0]]], shade(cor, .74), 1.4, ' stroke-linejoin="round"');
  o += riscos([[...nos, nos[0]]], cor, 3, ' stroke-linejoin="round"') + riscos([roda(r * .56, X + .06)], cor, 1.8);
  nos.forEach(p => { const q = iso(p[0], p[1], p[2]); o += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2.6" fill="${gradEsf(cor, 1.4, .7)}"/>`; });
  return o;
}

/** Erlenmeyer gigante no telhado, com líquido borbulhando e fumacinha colorida. */
export function frascoGigante(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h + .1, x = b.x + b.w / 2 + .3, y = b.y + b.d / 2 + .14, g = iso(x, y, z + .56), X = g[0], Y = g[1], liq = tom(P, '#36C98B', '#4BE3A0'), vidro = tom(P, '#DDF3EA', '#A9D8C6'), aro = tom(P, '#8FA9A0', '#CFF5E4');
  const raio = (h: number) => 4.4 + (18 - 4.4) * (1 - h / 34), e = (h: number, r = raio(h)) => `${f1(r)},${f1(r * .577)}`, nivel = 15, rn = raio(nivel);
  let o = box(x - .5, y - .5, z, 1, 1, .1, shade(P.concreto, .96)) + box(x - .38, y - .38, z + .1, .76, .76, .4, P.concreto) + folha([retY(y + .381, x - .26, x + .26, z + .18, z + .4)], P.cn) + lateral(x, y, z + .5, .06, .72, P.ferro) + elipseChao(x, y, z + .56, .72, shade(P.ferro, 1.5));
  if (P.noite) o += `<ellipse cx="${f1(X)}" cy="${f1(Y - 14)}" rx="42" ry="36" fill="${gradLuz('#4BE3A0', .5)}"/>`;
  // vidro de trás, líquido, espelho do líquido e vidro da frente
  o += `<path d="M${f1(X - 4.4)},${f1(Y - 34)}L${f1(X - 18)},${f1(Y)}A${e(0)} 0 0 0 ${f1(X + 18)},${f1(Y)}L${f1(X + 4.4)},${f1(Y - 34)}z" fill="${vidro}" opacity="${P.noite ? .4 : .6}"/>`;
  o += `<path d="M${f1(X - rn)},${f1(Y - nivel)}L${f1(X - 17)},${f1(Y - .4)}A17,9.8 0 0 0 ${f1(X + 17)},${f1(Y - .4)}L${f1(X + rn)},${f1(Y - nivel)}A${e(nivel)} 0 0 1 ${f1(X - rn)},${f1(Y - nivel)}z" fill="${gradCil(liq, 1.32)}"/><ellipse cx="${f1(X)}" cy="${f1(Y - nivel)}" rx="${f1(rn)}" ry="${f1(rn * .577)}" fill="${shade(liq, 1.24)}"/><ellipse cx="${f1(X - 2)}" cy="${f1(Y - nivel - 1)}" rx="${f1(rn * .5)}" ry="${f1(rn * .22)}" fill="${shade(liq, 1.42)}"/>`;
  o += ([[-6, 1, 2.1, 0], [4, -3, 1.6, .5], [-1, 5, 1.4, 1], [8, 2, 1.3, 1.4], [0, -8, 1.2, .8]] as number[][]).map(([dx, dy, r, d]) => `<circle class="cv-pisca" style="animation-delay:-${d}s" cx="${f1(X + dx)}" cy="${f1(Y + dy)}" r="${r}" fill="#FFFFFF" opacity=".75"/>`).join('');
  o += `<path d="M${f1(X - 4.4)},${f1(Y - 44)}V${f1(Y - 34)}L${f1(X - 18)},${f1(Y)}A${e(0)} 0 0 0 ${f1(X + 18)},${f1(Y)}L${f1(X + 4.4)},${f1(Y - 34)}V${f1(Y - 44)}" fill="${tom(P, 'rgba(255,255,255,.24)', 'rgba(220,255,240,.14)')}" stroke="${aro}" stroke-width="1.2" stroke-linejoin="round"/><path d="M${f1(X - 5)},${f1(Y - 30)}L${f1(X - 14.6)},${f1(Y - 5)}" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity=".7"/><path d="${[6, 11, 16, 21].map(h => `M${f1(X + raio(h) - 5.6)},${f1(Y - h + 4)}l4,-1.6`).join('')}" stroke="${shade(aro, .8)}" stroke-width=".9"/>`;
  o += `<ellipse cx="${f1(X)}" cy="${f1(Y - 44)}" rx="6" ry="3.4" fill="${aro}"/><ellipse cx="${f1(X)}" cy="${f1(Y - 44.4)}" rx="4.4" ry="2.4" fill="${shade(aro, .6)}"/>`;
  return o + ([[-1, -49, 3, 0], [3, -56, 2.4, .9], [-3, -62, 1.8, 1.7]] as number[][]).map(([dx, dy, r, d]) => `<circle class="cv-fumaca" style="animation-delay:-${d}s" cx="${f1(X + dx)}" cy="${f1(Y + dy)}" r="${r}" fill="${shade(liq, 1.2)}" opacity=".7"/>`).join('');
}

/** Três tanques de aço com tampa abaulada, anéis, registro e canos ligando um no outro. */
export function tanquesReagente(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h + .1, aco = tom(P, '#E3E9EE', '#8E97C6'), ts: [number, number, number, string][] = [[b.x + .5, b.y + .52, .98, '#F2B63E'], [b.x + 1.08, b.y + .5, .8, P.cn], [b.x + .48, b.y + 1.12, .72, '#4F9BE8']];
  const tanque = ([x, y, h, c]: [number, number, number, string]) => { const g = iso(x, y, z + h * .5); return lateral(x, y, z, .08, .26, P.ferro) + lateral(x, y, z + .06, h, .24, aco) + lateral(x, y, z + .06 + h * .34, h * .3, .243, c) + cupula(x, y, z + .06 + h, .24, shade(aco, 1.02)) + riscos([[[x - .02, y + .24, z + .16], [x - .02, y + .24, z + h - .04]]], P.ferro, 1.2) + `<circle cx="${f1(g[0] + 3)}" cy="${f1(g[1] + 3.6)}" r="1.7" fill="#FFFFFF" stroke="${P.ferro}" stroke-width=".7"/>`; };
  return tanque(ts[0]) + tubo([[ts[0][0], ts[0][1], z + 1.16], [ts[0][0] + .1, ts[0][1], z + 1.36], [ts[1][0], ts[1][1], z + 1.36], [ts[1][0], ts[1][1], z + .98]], aco, 2.2) + tanque(ts[1]) + tubo([[ts[0][0], ts[0][1] + .2, z + .5], [ts[2][0], ts[2][1], z + .5]], P.cn, 2.2) + tanque(ts[2]);
}
export const paineisQuimica = (b: Predio, n: number, P: Paleta) => solares(b.x + b.w - .72, b.y + .3, b.z0 + n * b.h + .1, P, 1, 2, .56, .48, .1, .2);

// ───── física ─────

/** Bancada de óptica e mecânica vista pela vitrine: prisma abrindo a luz, pêndulo de Newton e um ímã. */
function experimentos(Y: number, a: number, b: number, z0: number, z1: number, P: Paleta): string {
  const pt = (u: number, z: number): P3 => [u, Y, z], zb = z0 + .15, h = z1 - z0, pr = a + (b - a) * .34, zm = zb + .2, fim = a + (b - a) * .72, cores = ['#E5484D', '#F2913D', '#F2D14E', '#4FB86A', '#3FA0E0', '#8E6BFF'], bolas2: P3[] = [], fios: P3[][] = [], n0 = fim + .1, ps = (b - .06 - n0) / 5;
  for (let k = 0; k < 5; k++) { const u = n0 + (k + .5) * ps, s = k === 0 ? -.09 : 0; bolas2.push(pt(u + s, zb + .1 + (k === 0 ? .05 : 0))); fios.push([pt(u, z0 + h * .82), pt(u + s, zb + .1 + (k === 0 ? .05 : 0))]); }
  return folha([retY(Y, a, b, z0, zb - .03)], tom(P, '#7F9BB8', '#4C6488')) + folha([retY(Y, a, b, zb - .03, zb)], tom(P, '#FFFFFF', '#CFD8EE')) + riscos([[pt(a, zm + .1), pt(pr, zm)]], tom(P, '#FFFFFF', '#FFF3C8'), 1.6) +
    cores.map((c, k) => folha([[pt(pr + .04, zm + .03 - k * .008), pt(fim, zm + .2 - k * .055), pt(fim, zm + .145 - k * .055), pt(pr + .04, zm + .022 - k * .008)]], c)).join('') + folha([[pt(pr - .13, zb), pt(pr + .13, zb), pt(pr, zb + .3)]], tom(P, '#EAF6FF', '#C9DDF7'), ' opacity=".9"') + riscos([[pt(pr - .13, zb), pt(pr + .13, zb), pt(pr, zb + .3), pt(pr - .13, zb)]], tom(P, '#7FA8D6', '#8FA9D6'), .9) +
    riscos([[pt(n0 - .02, zb), pt(n0 - .02, z0 + h * .82), pt(b - .05, z0 + h * .82), pt(b - .05, zb)]], P.ferro, 1.3) + riscos(fios, P.ferro, .5) + pontos(bolas2, tom(P, '#5E6A84', '#A9B4DA'), 3.1) + pontos(bolas2.map(p => [p[0] - .015, p[1], (p[2] ?? 0) + .02] as P3), '#FFFFFF', 1);
}

/** Térreo da Física: a porta fica do lado do caminho do lago; na frente, a vitrine com os experimentos. */
export function fisicaParedes(b: Predio, P: Paleta): string {
  const z = b.z0, X = b.x + b.w, Y = b.y + b.d, c = tom(P, '#F4F1E9', P.parede), m = tom(P, '#FFFFFF', '#8E97C6'), pe = tom(P, '#B7C6C0', '#566A86'), yc = b.y + 1.1, a0 = b.x + .78, a1 = X - .78, v0 = z + .38, v1 = z + 1.14, quadro = (y0: number, y1: number, zq: number, h: number, cor: string) => folha([retX(X + .006, y0 - .03, y1 + .03, zq - .03, zq + h + .03)], shade(m, .78)) + folha([retX(X + .007, y0, y1, zq, zq + h)], cor);
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, c) + friso(b.x, b.y, b.w, b.d, z, .28, .04, pe, false) + cantaria('y', Y + .041, b.x - .04, X + .04, z, z + .28, pe, .14, .44) + cantaria('x', X + .041, b.y - .04, Y + .04, z, z + .28, pe, .14, .44) + quinas(X, Y, z + .28, z + b.h, m, .2, .17);
  o += nicho('y', Y + .003, [a0, a1, v0, v1], P, { prof: .12, parede: c, fundo: tom(P, '#26345E', '#3A4C86'), moldura: P.cn, larg: .055, piso: tom(P, '#8FA3C4', '#5C6FA8') }) + experimentos(Y + .004, a0 + .12, a1, v0 + .12, v1, P) + vidraca('y', Y + .005, [a0, a1, v0, v1], P, 3, '#FFFFFF');
  o += vaos('y', Y + .003, [[b.x + .2, b.x + .54, z + .44, z + 1.06], [X - .56, X - .24, z + .44, z + 1.06]], P, { parede: c, moldura: m, caixilho: 'cruz', semente: 3 });
  // quadro de avisos com a fórmula, do lado da porta
  const f = iso(X + .008, b.y + .36, z + .62);
  o += quadro(b.y + .12, b.y + .6, z + .44, .36, tom(P, '#2F6E58', '#1F4A40')) + `<text transform="translate(${f1(f[0])} ${f1(f[1])}) skewY(-30)" y="1.6" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="4.6" font-weight="700" fill="#F3FFF8">E=mc²</text>`;
  return o + escada(X + .14, yc - .4, .8, .26, z, 3, shade(P.concreto, 1.04), 'x') + porta('x', X + .004, yc, .62, z, 1.02, P, { cor: tom(P, '#2F6E58', '#234E48'), moldura: m, parede: c, folhas: 2, bandeira: true }) + marquise('x', X, yc - .48, yc + .48, z + 1.12, .34, P.cn, .07) + arandela('x', X, yc + .44, z + .72, P);
}

/** Cobertura da Física: planetário de cobre com estrelas, átomo no alto e o gerador de Van de Graaff soltando faísca. */
export function fisicaCupula(b: Predio, P: Paleta): string {
  const z = b.z0 + b.h, zt = z + .1, X = b.x + b.w, Y = b.y + b.d, xm = b.x + b.w / 2, ym = b.y + b.d / 2 - .06, c = tom(P, '#F4F1E9', P.parede), v = P.cn, cobre = tom(P, '#3FB08C', '#2E7F6C'), r = .72, zc = zt + .36, vig: P3[][] = [], dome = iso(xm, ym, zc), rx = r * U * 1.2247;
  for (let k = 0; k < 8; k++) { const a = -.62 + (k * 2.8) / 7, p = (d: number, h: number): P3 => [xm + Math.cos(a + d) * (r + .025), ym + Math.sin(a + d) * (r + .025), zt + h]; vig.push([p(-.1, .1), p(.1, .1), p(.1, .24), p(-.1, .24)]); }
  let o = cornija(b.x, b.y, b.w, b.d, z, c, { alt: .08, sai: .07, dentes: true }) + terraco(b.x - .04, b.y - .04, b.w + .08, b.d + .08, z + .08, P, c, { alt: .22 }) + arCondicionado(b.x + .24, b.y + .24, zt, P) + exaustor(X - .4, b.y + .36, zt, P, 1.2) + folha([projetarSombra(xm, ym, zt)], 'rgba(16,26,70,.16)');
  o += lateral(xm, ym, zt, .36, r + .02, c) + folha(vig, P.noite ? '#FFE3A0' : '#7FA8D6') + lateral(xm, ym, zt + .3, .06, r + .06, v) + elipseChao(xm, ym, zc, r + .06, shade(v, 1.1)) + cupula(xm, ym, zc, r, cobre) + nervuras(xm, ym, zc, r, 12, shade(cobre, .74), .8, [.45]);
  o += pontosTela(([[-.5, -.3], [-.22, -.62], [.12, -.44], [.4, -.62], [.56, -.24], [-.1, -.1], [-.64, -.02], [.26, -.12]] as Pt[]).map(([u, w]) => [dome[0] + u * rx, dome[1] + w * rx] as Pt), P.noite ? '#FFF1B8' : '#F6E9B8', 2);
  // átomo: núcleo e três órbitas
  const q = iso(xm, ym, zc + r + .5), el = P.noite ? '#FFE27A' : OURO, orb = [0, 60, 120].map(a => `<ellipse rx="11" ry="4" transform="rotate(${a})"/>`).join('');
  o += `<path d="M${f1(q[0])},${f1(q[1] + 14)}V${f1(q[1])}" stroke="${P.ferro}" stroke-width="1.6"/>` + (P.noite ? `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="22" fill="${gradLuz('#4BE3A0', .6)}"/>` : '') + `<g transform="translate(${f1(q[0])} ${f1(q[1])})"><g fill="none" stroke="${tom(P, shade(v, .8), '#7FF0C0')}" stroke-width="1.3">${orb}</g><circle r="3.4" fill="${gradEsf(v, 1.5, .7)}"/><circle cx="11" r="1.7" fill="${el}"/><circle cx="-5.5" cy="-9.5" r="1.7" fill="${el}"/><circle cx="-5.5" cy="9.5" r="1.7" fill="${el}"/></g>`;
  // gerador de Van de Graaff
  const gx = X - .5, gy = Y - .52, s = iso(gx, gy, zt + .74);
  o += lateral(gx, gy, zt, .1, .2, P.ferro) + lateral(gx, gy, zt + .1, .5, .07, tom(P, '#F2B63E', '#B98A34')) + `<circle cx="${f1(s[0])}" cy="${f1(s[1])}" r="6" fill="${gradEsf(tom(P, '#D5DCE6', '#8E97C6'), 1.4, .62)}"/><path class="cv-pisca" d="M${f1(s[0] + 5)},${f1(s[1] - 3)}l3.4,-1.4l-1,2.4l4,-.6M${f1(s[0] + 3)},${f1(s[1] - 5)}l1.4,-3.4l1.4,1.8l1.6,-3.6" fill="none" stroke="${tom(P, '#7D89FF', '#C9D2FF')}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>`;
  return o + letreiro('y', Y + .04, xm - .84, xm + .84, z + .02, z + .46, P, { cor: v, texto: 'FÍSICA', tam: 6.8, espaco: 1.1, esp: .07 });
}
const projetarSombra = (x: number, y: number, z: number): P3[] => Array.from({ length: 18 }, (_, k) => { const a = (k / 18) * Math.PI * 2; return [x + .26 + Math.cos(a) * .8, y - .06 + Math.sin(a) * .8, z + .003] as P3; });
