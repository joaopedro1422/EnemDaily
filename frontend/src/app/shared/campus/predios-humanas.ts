import {
  Paleta, Predio, P3, Face, U, iso, f1, shade, box, blocos, folha, riscos, pontos, retT, retX, retY, gradV, gradCil, gradEsf, gradLuz, clarao, elipseChao, cilindro, cilindroDeitado, lateral, cupula, esfera, sombraBloco, sombraRedonda, tom, OURO, SOMBRA, SOMBRA2,
  paredes, tomDaFace, vaos, distribuir, porta, escada, arandela, quinas, quinaSolta, cantaria, cornija, friso, lajeAberta, colunata, pilares, duasAguas, parabolica, texto, noPlano, nicho, estandarte, sebe, arvore, pedras, canteiro
} from './motor';

// Área de Humanas: templo grego, institutos de História e Geografia, globo, obelisco, liberdade e ruínas.

const marmore = (P: Paleta) => tom(P, '#F7F3EA', '#A9AECF');
const marmoreSombra = (P: Paleta) => tom(P, '#E4DDCD', '#8C92B8');
const azulTelha = (P: Paleta) => tom(P, '#1592CF', '#0B7AAB');
const ouro = (P: Paleta) => tom(P, OURO, '#D9A93A');

/** Ornamento em chama (acrotério) no alto dos frontões. */
function acroterio(x: number, y: number, z: number, s: number, P: Paleta): string {
  const q = iso(x, y, z), au = ouro(P);
  return `<path d="M${f1(q[0])},${f1(q[1] - 9 * s)}q${f1(3.2 * s)},${f1(4.4 * s)} ${f1(1.4 * s)},${f1(9.4 * s)}h${f1(-2.8 * s)}q${f1(-1.8 * s)},${f1(-5 * s)} ${f1(1.4 * s)},${f1(-9.4 * s)}z" fill="${gradEsf(au, 1.35, .66)}"/>`;
}

// ───── templo ─────

export interface Templo { x: number; y: number; w: number; d: number; }
const zEst = .36, zCap = 2.21;

export function temploBase(t: Templo, P: Paleta): string {
  const m = marmore(P), ms = marmoreSombra(P), juntas: P3[][] = [];
  let o = sombraBloco(P, t.x, t.y, t.w, t.d, zEst);
  for (let i = 0; i < 3; i++) {
    const e = i * .1, x = t.x + e, y = t.y + e, w = t.w - 2 * e, d = t.d - 2 * e, X = x + w, Y = y + d, z = i * .12;
    o += box(x, y, z, w, d, .12, i === 2 ? m : ms, { t: shade(m, .98) });
    for (let k = 1; k < 9; k++) { const u = x + (w * (k + (i % 2 ? .3 : 0))) / 9, v = y + (d * (k + (i % 2 ? .3 : 0))) / 9; juntas.push([[u, Y + .001, z], [u, Y + .001, z + .12]], [[X + .001, v, z], [X + .001, v, z + .12]]); }
  }
  const lajes: P3[][] = [];
  for (let k = 1; k < 8; k++) lajes.push([[t.x + .2 + ((t.w - .4) * k) / 8, t.y + t.d - .95, zEst + .001], [t.x + .2 + ((t.w - .4) * k) / 8, t.y + t.d - .2, zEst + .001]], [[t.x + t.w - .95, t.y + .2 + ((t.d - .4) * k) / 8, zEst + .001], [t.x + t.w - .2, t.y + .2 + ((t.d - .4) * k) / 8, zEst + .001]]);
  return o + riscos(juntas, shade(ms, .84), .6) + riscos(lajes, shade(ms, .92), .6);
}

export function temploCela(t: Templo, P: Paleta): string {
  const x0 = t.x + .55, x1 = t.x + t.w - .65, y0 = t.y + .5, y1 = t.y + t.d - .62, h = zCap - zEst, par = shade(marmore(P), .97), b = { x: x0, y: y0, w: x1 - x0, d: y1 - y0 }, yc = (y0 + y1) / 2, az = azulTelha(P), m = marmore(P);
  let o = sombraBloco(P, x0, y0, b.w, b.d, zCap) + lajeAberta(x0, y0, b.w, b.d, zCap, P) + paredes(b, zEst, h, par) + cantaria('y', y1 + .001, x0, x1, zEst, zCap, par, .31, .72) + cantaria('x', x1 + .001, y0, y1, zEst, zCap, par, .31, .72) + friso(x0, y0, b.w, b.d, zEst, .16, .04, marmoreSombra(P), false);
  // nichos com estátuas
  for (let i = 0; i < 3; i++) {
    const xc = x0 + ((i + .5) * b.w) / 3, c = iso(xc + .05, y1, zEst + .62);
    o += nicho('y', y1 + .003, [xc - .32, xc + .32, zEst + .42, zEst + 1.56], P, { prof: .13, parede: par, fundo: az, moldura: m, larg: .06 }) + `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)"><path d="M-3.4,0L-2.6,-9Q-2.8,-12 0,-12.6Q2.8,-12 2.6,-9L3.4,0z" fill="${gradCil(m, 1.3)}"/><circle cy="-15" r="2.2" fill="${gradEsf(m, 1.1, .74)}"/><path d="M-1.2,-1V-8M1,-1Q1.6,-6 .6,-10M-2.6,-9L-4.2,-5" fill="none" stroke="${shade(m, .74)}" stroke-width=".7" stroke-linecap="round"/></g>`;
  }
  // portas de bronze com moldura de mármore
  o += porta('x', x1 + .004, yc, .84, zEst, 1.46, P, { cor: tom(P, '#9A6A34', '#6E4A28'), moldura: m, parede: par, folhas: 2 }) + folha([retX(x1 + .012, yc - .56, yc + .56, zEst + 1.54, zEst + 1.64)], tomDaFace('x', ouro(P)));
  return o + folha([retY(y1 + .012, x0, x1, zCap - .42, zCap), retX(x1 + .012, y0, y1, zCap - .42, zCap)], SOMBRA);
}

export function temploColunata(t: Templo, P: Paleta): string {
  const xf = t.x + t.w - .45, ys = t.y + t.d - .45, nf = Math.round((t.d - .9) / .6) + 1, lado: [number, number][] = [], frente: [number, number][] = [], luz: string[] = [];
  for (let i = 0; i < 7; i++) lado.push([t.x + .45 + (i * (t.w - .9)) / 7, ys]);
  for (let i = 0; i < nf; i++) frente.push([xf, t.y + .45 + (i * (t.d - .9)) / (nf - 1)]);
  const pts = [...lado, ...frente].sort((a, b) => a[0] + a[1] - (b[0] + b[1])), z = zEst + .002;
  if (P.noite) for (const [x, y] of pts) { const g = iso(x, y, zEst + .75); luz.push(`<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="9" ry="24" fill="${gradLuz('#FFE3A0', .3)}"/>`); }
  return folha(pts.map(([x, y]) => [[x, y + .12, z], [x + .55, y - .06, z], [x + .55, y - .3, z], [x, y - .12, z]]), SOMBRA) + luz.join('') + colunata(pts, zEst, zCap - zEst, .142, marmore(P), { ordem: 'dorica' });
}

/** Altura da faixa azul com o nome: a cornija avança por cima dela, então sobra espaço para as letras inteiras. */
const ALT_FRISO = .37;
export function temploEntablamento(t: Templo, P: Paleta): string {
  const m = marmore(P), x0 = t.x + .22, y0 = t.y + .22, w = t.w - .44, d = t.d - .44, X = x0 + w, Y = y0 + d, az = azulTelha(P), z = zCap + .2, tri: P3[][] = [], triX: P3[][] = [], sulco: P3[][] = [], sulcoX: P3[][] = [], ros: P3[] = [], h = ALT_FRISO;
  let o = sombraBloco(P, x0, y0, w, d, zCap + .55) + box(x0, y0, zCap, w, d, .2, m) + friso(x0, y0, w, d, zCap + .165, .035, .02, ouro(P), false) + box(x0, y0, z, w, d, h, az, { t: shade(m, .95) });
  const n = 9, un = (w - .2) / n;
  for (let i = 0; i <= n; i++) { const x = x0 + .1 + i * un; tri.push(retY(Y + .012, x - .085, x + .085, z, z + h)); for (const k of [-.045, 0, .045]) sulco.push([[x + k, Y + .014, z + .03], [x + k, Y + .014, z + h - .1]]); if (i < n) ros.push([x + un / 2, Y + .012, z + .14]); }
  for (const v of [.1, .42, d - .42, d - .1]) { const y = y0 + v; triX.push(retX(X + .012, y - .085, y + .085, z, z + h)); for (const k of [-.045, 0, .045]) sulcoX.push([[X + .014, y + k, z + .03], [X + .014, y + k, z + h - .1]]); }
  o += folha(tri, m) + folha(triX, shade(m, .8)) + riscos(sulco, shade(m, .74), .9) + riscos(sulcoX, shade(m, .6), .9) + pontos(ros, shade(az, .66), 5) + pontos(ros, ouro(P), 3.8) + pontos(ros, shade(az, .8), 1.3);
  o += texto('x', X + .014, (y0 + Y) / 2, z + .13, 'HUMANAS', P.noite ? '#FFE9A8' : '#FFFFFF', 6.6, 1.5, shade(az, .52));
  return o + cornija(x0, y0, w, d, z + h, m, { alt: .09, sai: .11, dentes: true });
}

export function temploFrontao(t: Templo, P: Paleta): string {
  const x0 = t.x + .1, y0 = t.y + .1, X = t.x + t.w - .1, Y = t.y + t.d - .1, ze = zCap + .32 + ALT_FRISO, za = ze + .92, ym = (y0 + Y) / 2, az = azulTelha(P), m = marmore(P), s = shade(az, .5), F = X + .006, antefixas: P3[] = [];
  let o = sombraBloco(P, x0, y0 + .8, X - x0, Y - y0 - 1.6, za) + duasAguas(x0, y0, X, Y, ze, za, 'x', az, P, { frontao: shade(m, .84), tabeira: m });
  for (let k = 0; k <= 12; k++) antefixas.push([x0 + .06 + ((X - x0 - .12) * k) / 12, Y, ze + .05]);
  o += pontos(antefixas, shade(m, .8), 3.4) + pontos(antefixas.map(p => [p[0], p[1], (p[2] ?? 0) + .02] as P3), m, 2.6);
  const tri = (e: number, b: number, c: number): P3[] => [[F, y0 + e, ze + b], [F, Y - e, ze + b], [F, ym, za - c]];
  o += folha([tri(.34, .07, .15)], gradV(shade(az, .72), shade(az, .96))) + riscos([[...tri(.34, .07, .15), tri(.34, .07, .15)[0]]], tomDaFace('x', ouro(P)), 1, ' stroke-linejoin="round"');
  // a coruja de Atena, entre ramos de oliveira
  const folhas = (l: number) => [[-14.5, 4.4, -24], [-12, 2.6, -40], [-9.4, 1.2, -52], [-12.8, 5.8, 10], [-10, 5, 0]].map(([x, y, a]) => `<ellipse cx="${x * l}" cy="${y}" rx="2" ry=".95" transform="rotate(${a * l} ${x * l} ${y})"/>`).join('');
  o += noPlano('x', F + .003, ym, ze + .34, `<path d="M-15.6,5.4Q-10,4.6 -6.4,-1M15.6,5.4Q10,4.6 6.4,-1" fill="none" stroke="${m}" stroke-width=".9" stroke-linecap="round"/><g fill="${m}">${folhas(-1)}${folhas(1)}</g>` +
    `<path d="M-4,6.4Q-5.6,1 -4.4,-3L-4.6,-8.6L-2,-6.8Q0,-7.8 2,-6.8L4.6,-8.6L4.4,-3Q5.6,1 4,6.4Q0,8.4 -4,6.4z" fill="${SOMBRA2}" transform="translate(.8 .8)"/><path d="M-4,6.4Q-5.6,1 -4.4,-3L-4.6,-8.6L-2,-6.8Q0,-7.8 2,-6.8L4.6,-8.6L4.4,-3Q5.6,1 4,6.4Q0,8.4 -4,6.4z" fill="${gradEsf(m, 1.08, .8)}"/>` +
    `<circle cx="-1.8" cy="-3.8" r="1.8" fill="${s}"/><circle cx="1.8" cy="-3.8" r="1.8" fill="${s}"/><circle cx="-1.8" cy="-3.8" r=".8" fill="${ouro(P)}"/><circle cx="1.8" cy="-3.8" r=".8" fill="${ouro(P)}"/><path d="M-.8,-2.4h1.6l-.8,1.9z" fill="${ouro(P)}"/><path d="M-2.4,1q2.4,1.8 4.8,0M-2.6,3.2q2.6,1.8 5.2,0M-2.2,5.2q2.2,1.4 4.4,0" fill="none" stroke="${shade(m, .66)}" stroke-width=".7" stroke-linecap="round"/>`, .92);
  return o + acroterio(X, y0, ze + .02, .8, P) + acroterio(X, ym, za + .02, 1.1, P) + acroterio(X, Y, ze + .02, .8, P);
}

/** Duas piras de bronze ao lado da entrada e a luz que sobe pelas colunas. */
export function temploLuzes(t: Templo, P: Paleta): string {
  const x = t.x + t.w + .3, yc = t.y + t.d / 2, br = tom(P, '#B07A3C', '#8A5E36'), X = t.x + t.w - .1;
  const pira = (y: number) => {
    const c = iso(x, y, .78);
    return sombraBloco(P, x - .16, y - .16, .32, .32, .8) + box(x - .2, y - .2, 0, .4, .4, .1, marmoreSombra(P)) + box(x - .15, y - .15, .1, .3, .3, .46, marmore(P)) + box(x - .19, y - .19, .56, .38, .38, .06, marmore(P)) + (P.noite ? `<circle cx="${f1(c[0])}" cy="${f1(c[1] - 6)}" r="24" fill="${gradLuz('#FFB84D', .6)}"/>` : '') +
      `<path d="M${f1(c[0] - 6)},${f1(c[1] - .6)}q.4,5 6,5t6,-5z" fill="${gradCil(br, 1.5)}"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1] - .6)}" rx="6" ry="2.3" fill="${shade(br, .56)}"/><g class="cv-pisca" style="animation-duration:1.7s;animation-delay:-${f1((y * 3) % 1.5)}s"><path d="M${f1(c[0] - 3.6)},${f1(c[1])}q-2.4,-6 1.4,-9.4q.4,2.6 2,3q-.6,-4.4 2,-7.6q.2,4.4 2.4,6.4q1.8,3.6 -.6,7.6z" fill="#FF9A3D"/><path d="M${f1(c[0] - 1.8)},${f1(c[1])}q-1,-3.6 1.6,-6.4q2.6,3 2,6.4z" fill="#FFE27A"/></g>`;
  };
  return (P.noite ? clarao(X, yc, zCap + .8, 46, 30, '#FFE3A0', .3) : '') + pira(yc - 1.6) + pira(yc + 1.6);
}

// ───── institutos ─────

const paredeInst = (P: Paleta) => tom(P, '#F1EADB', '#8A92BE');

/** Um andar do Instituto de História: térreo em pedra rústica com janelas em arco, segundo com frontõezinhos. */
export function historiaAndar(b: Predio, i: number, P: Paleta): string {
  const z = b.z0 + i * b.h, X = b.x + b.w, Y = b.y + b.d, c = paredeInst(P), m = marmore(P), n = 5, xs = distribuir(b.x + .06, X - .06, n, .3, z + .34, z + .98, k => i === 0 && k === 2), ys = distribuir(b.y + .06, Y - .06, 3, .3, z + .34, z + .98);
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, i ? c : shade(c, .97));
  if (!i) o += cantaria('y', Y + .001, b.x, X, z, z + b.h, c, .2, .5) + cantaria('x', X + .001, b.y, Y, z, z + b.h, c, .2, .5);
  o += vaos('y', Y + .003, xs, P, { arco: !i, parede: c, moldura: m, caixilho: 'grade', verga: i ? m : undefined, semente: i * 3 + 2, cortina: !!i }) + vaos('x', X + .003, ys, P, { arco: !i, parede: c, moldura: m, caixilho: 'grade', verga: i ? m : undefined, semente: i * 3 + 7, cortina: !!i });
  if (i) {
    // frontõezinhos em cima das janelas nobres
    const t = (a: number, e: number, p: (u: number, q: number) => P3): P3[] => [p(a - .07, z + 1.05), p(e + .07, z + 1.05), p((a + e) / 2, z + 1.18)];
    o += folha(xs.map(([a, e]) => t(a, e, (u, q) => [u, Y + .04, q])), m) + folha(ys.map(([a, e]) => t(a, e, (u, q) => [X + .04, u, q])), shade(m, .8)) + friso(b.x, b.y, b.w, b.d, z, .1, .06, m) + quinas(X, Y, z + .1, z + b.h, m, .2, .18);
  } else o += friso(b.x, b.y, b.w, b.d, z, .16, .05, marmoreSombra(P), false);
  return o;
}

/** Portal do Instituto de História: porta em arco entre duas colunas, com verga saliente. */
export function historiaEntrada(b: Predio, P: Paleta, xc: number): string {
  const Y = b.y + b.d, z = b.z0, m = marmore(P);
  return sombraBloco(P, xc - .6, Y, 1.2, .34, z) + box(xc - .62, Y, 0, 1.24, .36, z, marmoreSombra(P)) + escada(xc - .5, Y + .36, 1, .24, z, 2, marmoreSombra(P), 'y') + porta('y', Y + .004, xc, .52, z, .98, P, { cor: tom(P, '#8A5A2B', '#5E4028'), arco: true, moldura: m, parede: paredeInst(P), folhas: 2 }) +
    colunata([[xc - .44, Y + .2], [xc + .44, Y + .2]], z, .98, .07, m, { ordem: 'jonica', capitel: ouro(P) }) + box(xc - .6, Y, z + .98, 1.2, .34, .12, m) + box(xc - .64, Y, z + 1.1, 1.28, .38, .05, ouro(P)) + arandela('y', Y, xc - .28, z + .62, P) + arandela('y', Y, xc + .28, z + .62, P);
}

/** Pilastras coríntias nas duas fachadas. */
export function pilastras(b: Predio, n: number, P: Paleta): string {
  const X = b.x + b.w, Y = b.y + b.d, k = 5, us = Array.from({ length: k + 1 }, (_, i) => b.x + .06 + (i * (b.w - .12)) / k), vs = Array.from({ length: 4 }, (_, i) => b.y + .06 + (i * (b.d - .12)) / 3), z1 = b.z0 + n * b.h, o = { base: marmoreSombra(P), capitel: ouro(P) };
  return pilares('x', X, vs, b.z0 + .16, z1, .12, .05, marmore(P), o) + pilares('y', Y, us, b.z0 + .16, z1, .12, .05, marmore(P), o);
}

/** Cobertura clássica: friso com o nome, cornija com dentículos, telhado azul e frontão. frente diz a face do frontão. */
export function telhadoClassico(b: Predio, n: number, P: Paleta, frente: Face, nome?: string): string {
  const z = b.z0 + n * b.h, x0 = b.x - .14, y0 = b.y - .14, X = b.x + b.w + .14, Y = b.y + b.d + .14, az = azulTelha(P), m = marmore(P), alt = frente === 'y' ? Math.min(.9, (X - x0) * .3) : Math.min(.9, (Y - y0) * .3), ze = z + .16, za = ze + alt, xm = (x0 + X) / 2, ym = (y0 + Y) / 2;
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + .5) + friso(b.x, b.y, b.w, b.d, z - .37, .37, .035, az) + friso(b.x, b.y, b.w, b.d, z - .4, .03, .05, ouro(P), false);
  if (nome) o += texto('y', b.x + b.w / 2, Y - .1, z - .26, nome, P.noite ? '#FFE9A8' : '#FFFFFF', 5.2, 1.3, shade(az, .52));
  o += cornija(b.x, b.y, b.w, b.d, z, m, { alt: .1, sai: .12, dentes: true }) + duasAguas(x0, y0, X, Y, ze, za, frente === 'y' ? 'y' : 'x', az, P, { frontao: shade(m, frente === 'y' ? 1 : .84), tabeira: m });
  const p = (e: number, q: number): P3 => (frente === 'y' ? [e, Y + .006, q] : [X + .006, e, q]), a = (frente === 'y' ? x0 : y0) + .3, c = (frente === 'y' ? X : Y) - .3, md = (a + c) / 2, t = [p(a, ze + .06), p(c, ze + .06), p(md, za - .13)];
  o += folha([t], frente === 'y' ? gradV(shade(az, .86), shade(az, 1.04)) : gradV(shade(az, .7), shade(az, .9))) + riscos([[...t, t[0]]], tomDaFace(frente, ouro(P)), 1, ' stroke-linejoin="round"');
  return o + (frente === 'y' ? acroterio(x0, Y, ze, .7, P) + acroterio(xm, Y, za, .95, P) + acroterio(X, Y, ze, .7, P) : acroterio(X, y0, ze, .7, P) + acroterio(X, ym, za, .95, P) + acroterio(X, Y, ze, .7, P));
}

const geoTeto = (b: Predio, n: number, frente: Face) => {
  const z = b.z0 + n * b.h, x0 = b.x - .14, y0 = b.y - .14, X = b.x + b.w + .14, Y = b.y + b.d + .14, ze = z + .16, alt = frente === 'y' ? Math.min(.9, (X - x0) * .3) : Math.min(.9, (Y - y0) * .3);
  return { x0, y0, X, Y, ze, alt, za: ze + alt, xm: (x0 + X) / 2, ym: (y0 + Y) / 2 };
};

export function escadariaMarmore(b: Predio, P: Paleta): string {
  const Y = b.y + b.d, xc = b.x + b.w / 2, m = marmoreSombra(P), pe = (x: number) => sombraBloco(P, x, Y, .24, .5, .4) + box(x, Y, 0, .24, .5, .34, marmore(P)) + box(x - .02, Y - .02, .34, .28, .54, .05, marmore(P)) + esfera(x + .12, Y + .25, .5, 3.4, marmore(P));
  return pe(xc - .95) + sombraBloco(P, xc - .7, Y, 1.4, .62, .25) + box(xc - .71, Y, 0, 1.42, .3, b.z0, m) + escada(xc - .71, Y + .3, 1.42, .33, b.z0, 3, m, 'y') + folha([retT(xc - .2, Y, xc + .2, Y + .3, b.z0 + .002)], tom(P, '#B23A4E', '#7A2C40')) + pe(xc + .71);
}

export function estandartes(b: Predio, n: number, P: Paleta): string {
  const Y = b.y + b.d + .06, z1 = b.z0 + n * b.h - .47, au = ouro(P), arte = `<circle r="3.4" fill="none" stroke="${au}" stroke-width="1"/><path d="M-1.6,2V-1M0,2V-1M1.6,2V-1M-2.4,-1.2L0,-2.8L2.4,-1.2zM-2.4,2.2h4.8" fill="${au}" stroke="${au}" stroke-width=".7"/>`;
  return estandarte('y', Y, b.x + .576, z1, .66, .3, P.ch, P, arte) + estandarte('y', Y, b.x + b.w - .576, z1, .66, .3, P.ch, P, arte);
}

export function relogioFrontao(b: Predio, n: number, P: Paleta): string {
  const t = geoTeto(b, n, 'y'), z = t.ze + t.alt * .42, au = ouro(P), tinta = '#1E2A5A';
  return (P.noite ? clarao(t.xm, t.Y, z, 15, 15, '#FFE9A8', .55) : '') + noPlano('y', t.xm, t.Y + .012, z, `<circle cx=".7" cy=".9" r="7" fill="${SOMBRA2}"/><circle r="6.9" fill="${gradEsf(au, 1.3, .68)}"/><circle r="5.4" fill="${P.noite ? '#FFF3C8' : '#FFFDF6'}"/>` + Array.from({ length: 12 }, (_, k) => { const a = (k * Math.PI) / 6; return `<circle cx="${f1(Math.sin(a) * 4.3)}" cy="${f1(-Math.cos(a) * 4.3)}" r="${k % 3 ? .35 : .65}" fill="${tinta}"/>`; }).join('') + `<path d="M0,0V-3.6M0,0L2.6,1.2" stroke="${tinta}" stroke-width="1" stroke-linecap="round"/>`);
}

export function lanternaCobre(b: Predio, n: number, P: Paleta): string {
  const t = geoTeto(b, n, 'y'), cobre = tom(P, '#3FA38A', '#2F7A6A'), m = marmore(P), z = t.za - .12, x = t.xm, y = t.ym, cs = [0, 1, 2, 3, 4].map(k => { const a = -.7 + k * .72; return [x + Math.cos(a) * .19, y + Math.sin(a) * .19] as const; }), g = iso(x, y, z + .98);
  return sombraBloco(P, x - .2, y - .2, .4, .4, z + .7) + box(x - .3, y - .3, z, .6, .6, .14, m) + cilindro(x, y, z + .14, .34, .15, P.noite ? '#FFE3A0' : tom(P, '#7FA0C8', '#7FA0C8')) + blocos(cs.map(([a, c]) => [a - .025, c - .025, z + .14, .05, .05, .34]), m) + cilindro(x, y, z + .48, .07, .27, m) + cupula(x, y, z + .55, .24, cobre) + `<path d="M${f1(g[0])},${f1(g[1] + 5)}v-7" stroke="${ouro(P)}" stroke-width="1.3" stroke-linecap="round"/>` + esfera(x, y, z + .92, 1.8, ouro(P));
}

/** Instituto de Geografia: base rústica, janelas nos cantos e a porta virada para o jardim. */
export function geografiaParedes(b: Predio, P: Paleta): string {
  const z = b.z0, X = b.x + b.w, Y = b.y + b.d, c = paredeInst(P), m = marmore(P), yc = b.y + b.d / 2;
  return sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, c) + friso(b.x, b.y, b.w, b.d, z, .22, .05, marmoreSombra(P), false) + cantaria('y', Y + .052, b.x - .05, X + .05, z, z + .22, marmoreSombra(P), .11, .4) + cantaria('x', X + .052, b.y - .05, Y + .05, z, z + .22, marmoreSombra(P), .11, .4) + quinas(X, Y, z + .22, z + b.h, m, .2, .18) + quinaSolta('y', Y + .012, b.x, 1, z + .22, z + b.h, m, .2, .18) +
    vaos('y', Y + .003, [[b.x + .24, b.x + .52, z + .36, z + .94], [X - .52, X - .24, z + .36, z + .94]], P, { arco: true, parede: c, moldura: m, caixilho: 'grade', semente: 5 }) + escada(X + .14, yc - .34, .68, .26, z, 2, marmoreSombra(P), 'x') + porta('x', X + .004, yc, .46, z, .84, P, { cor: tom(P, '#1E6E9E', '#174E70'), arco: true, moldura: m, parede: c }) + folha([retY(Y + .006, b.x + .62, X - .62, z + .3, z + .9)], shade(c, .92));
}

/** Mapa-múndi em azulejo na fachada, com moldura dourada e a linha do equador. */
export function mapaMundi(b: Predio, P: Paleta): string {
  const Y = b.y + b.d, a = b.x + .62, e = b.x + b.w - .62, z0 = b.z0 + .26, z1 = b.z0 + .9, xc = (a + e) / 2, mar = tom(P, '#BFE3F6', '#1E3A66'), terra = tom(P, '#3FA76A', '#2C7A58'), F = Y + .02, l: P3[][] = [];
  for (let k = 1; k < 10; k++) l.push([[a + ((e - a) * k) / 10, F + .002, z0], [a + ((e - a) * k) / 10, F + .002, z1]]);
  for (let k = 1; k < 4; k++) l.push([[a, F + .002, z0 + ((z1 - z0) * k) / 4], [e, F + .002, z0 + ((z1 - z0) * k) / 4]]);
  const cont = 'M-23,-6.4l4.6,-1.2l5,.4l1.6,1.8l-2.8,1.4l-1,2.2l-2.4,.5l.6,1.4l-1.8,-.8l-1.8,-2.6l-2,-1zM-9.6,-7.6l3,-.4l-1,2.2l-1.4,.2zM-14,.8l3,0l2.8,1.8l-1.4,2.8l-1.8,2.4l-1,-.2l-.6,-3.2l-1.4,-2zM-1.4,-4.6l2,-1.8l3,-.4l1,1.6l-1.6,1.8l-2.4,.2zM-2,-1.4l4,-.6l2.6,1l1.8,2.2l-1.8,1.2l-1,3l-1.8,.8l-1.2,-3.2l-2.4,-1.2zM5.6,-6.4l6,-1l8,.6l3,1.4l-2.4,1.2l-1.4,2.2l-2.6,.6l-1.6,2l-1.4,-1.8l-2,1.2l-1.4,-2.4l-3.2,-.6l-1.6,-1.6zM16.6,3.6l3,-1l2.6,1.2l-.6,2l-3.6,.4z';
  return folha([retY(F - .01, a - .06, e + .06, z0 - .06, z1 + .06)], gradV(shade(ouro(P), 1.16), shade(ouro(P), .8))) + folha([retY(F, a, e, z0, z1)], gradV(shade(mar, 1.05), shade(mar, .92))) + riscos(l, tom(P, '#FFFFFF', '#3E5F98'), .6, ' opacity=".8"') + noPlano('y', xc, F + .003, (z0 + z1) / 2, `<path d="${cont}" fill="${shade(terra, .7)}" transform="translate(.5 .6)"/><path d="${cont}" fill="${terra}"/>`, .86) + riscos([[[a, F + .004, (z0 + z1) / 2 - .02], [e, F + .004, (z0 + z1) / 2 - .02]]], P.lc, .8, ' stroke-dasharray="2.4 1.6"');
}

/** Estação meteorológica no telhado: anemômetro girando, biruta e o abrigo branco dos instrumentos. */
export function estacaoMeteorologica(b: Predio, n: number, P: Paleta): string {
  const t = geoTeto(b, n, 'x'), x = t.X - .55, y = t.ym, z = t.za - .06, top = iso(x, y, z + 1), ven = iso(x, y, z + .66), br = tom(P, '#FFFFFF', '#C9CEE6');
  return box(x - .75, y - .16, z - .08, .34, .32, .4, br) + riscos([.04, .11, .18, .25].map(k => [[x - .72, y + .162, z + k], [x - .44, y + .162, z + k]] as P3[]), shade(br, .72), .8) + box(x - .8, y - .21, z + .32, .44, .42, .05, shade(br, .94)) + riscos([[[x, y, z - .05], [x, y, z + .98]]], P.ferro, 1.8) +
    `<g class="cv-gira" style="transform-origin:${f1(top[0])}px ${f1(top[1])}px">${[0, 120, 240].map(a => { const c = Math.cos((a * Math.PI) / 180) * 7, d = Math.sin((a * Math.PI) / 180) * 7; return `<path d="M${f1(top[0])},${f1(top[1])}l${f1(c)},${f1(d)}" stroke="${P.ferro}" stroke-width="1"/><circle cx="${f1(top[0] + c)}" cy="${f1(top[1] + d)}" r="2.1" fill="${gradEsf(P.ch, 1.3, .7)}"/>`; }).join('')}<circle cx="${f1(top[0])}" cy="${f1(top[1])}" r="1.3" fill="${P.ferro}"/></g>` +
    `<path d="M${f1(ven[0] - 8)},${f1(ven[1] + 1.6)}l3,-3.2l1.4,2l9.6,-2v-2.2l5,3l-4.4,3.6v-2l-10,2.2l-1.8,1.8z" fill="${ouro(P)}"/>`;
}

export function rosaFrontao(b: Predio, n: number, P: Paleta): string {
  const t = geoTeto(b, n, 'x'), au = tomDaFace('x', ouro(P)), estrela = (r: number, r2: number, g: number) => Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2 - Math.PI / 2 + g, q = k % 2 ? r2 : r; return `${f1(Math.cos(a) * q)},${f1(Math.sin(a) * q)}`; }).join(' ');
  return noPlano('x', t.X + .012, t.ym, t.ze + t.alt * .37, `<circle r="4.6" fill="none" stroke="${au}" stroke-width=".8"/><polygon points="${estrela(4.2, 1.2, Math.PI / 4)}" fill="${shade(au, .78)}"/><polygon points="${estrela(5.8, 1.3, 0)}" fill="${ouro(P)}"/><circle r="1" fill="#FFFFFF"/>`);
}

export function antenaSatelite(b: Predio, n: number, P: Paleta): string {
  const t = geoTeto(b, n, 'x');
  return parabolica(t.x0 + .8, t.ym, t.za - .12, P, 8.6);
}

// ───── monumentos ─────

/** Globo terrestre num pedestal de mármore, com o aro de bronze inclinado. s é a escala do conjunto. */
export function globoMonumental(x: number, y: number, P: Paleta, s = 1): string {
  const m = marmore(P), ms = marmoreSombra(P), h = 1.05 * s, r = 22 * s, z = .34 * s + h + r / U + .03, c = iso(x, y, z), mar = tom(P, '#1E9FDB', '#0F6FA6'), terra = tom(P, '#46B978', '#2A8A62'), br = tom(P, '#B07A3C', '#9A6E3E'), k = f1(s * 100) / 100, a = .62 * s, e = .46 * s;
  const cont = 'M-15,-13q5,-6 12,-5l2,3l-4,2l1,3l-5,2l-1,4l-4,1l-5,-4q-1,-4 4,-6zM-9,2l5,-1l6,3l-1,5l-4,6l-3,3q-4,-4 -4,-9zM4,-16l7,1q6,3 8,9l-3,1l-3,-3l-4,2l-4,-1l-3,-4zM6,-3l6,-1l5,3l-1,6l-4,6l-3,1l-2,-7l-3,-3zM-19,2l3,1l1,5l-2,1q-2,-3 -2,-7z';
  let o = sombraRedonda(P, x, y, .5 * s, 2.4 * s) + box(x - a, y - a, 0, 2 * a, 2 * a, .16 * s, ms, { t: shade(m, .98) }) + box(x - e, y - e, .16 * s, 2 * e, 2 * e, .18 * s, m) + folha([retY(y + e + .002, x - e * .6, x + e * .6, .2 * s, .3 * s)], ouro(P));
  o += lateral(x, y, .34 * s, .1 * s, .27 * s, ms) + elipseChao(x, y, .44 * s, .27 * s, m) + lateral(x, y, .44 * s, h - .22 * s, .15 * s, m, .19 * s) + lateral(x, y, .22 * s + h, .12 * s, .3 * s, ouro(P), .2 * s) + elipseChao(x, y, .34 * s + h, .3 * s, shade(ouro(P), 1.1));
  if (P.noite) o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r + 14)}" fill="${gradLuz('#7FCBF0', .45)}"/>`;
  return o + `<g transform="translate(${f1(c[0])} ${f1(c[1])}) scale(${k})"><circle r="22" fill="${gradEsf(mar, 1.36, .58)}"/><g transform="rotate(-23)"><path d="${cont}" fill="${shade(terra, .62)}" transform="translate(.7 .9)"/><path d="${cont}" fill="${terra}"/><path d="M-13,-15.6q4,-3 8.4,-2.4M6,-14.8q5,.8 8,4.4M8,-2.2l4,-.6l3.4,2" fill="none" stroke="${shade(terra, 1.3)}" stroke-width="1.2" stroke-linecap="round"/><g fill="none" stroke="#FFFFFF" stroke-width=".6" opacity=".38"><ellipse rx="22" ry="6.6"/><ellipse cy="-9" rx="19.8" ry="5.4"/><ellipse cy="9" rx="19.8" ry="5.4"/><ellipse rx="9" ry="22"/><path d="M0,-22V22"/></g></g>` +
    `<path d="M15.6,-15.5A22,22 0 1 1 -15.5,15.6A25,25 0 0 0 15.6,-15.5z" fill="${shade(mar, .3)}" opacity=".3"/><ellipse cx="-8.6" cy="-10.6" rx="6" ry="3.8" fill="#FFFFFF" opacity=".34" transform="rotate(-38 -8.6 -10.6)"/>` +
    `<g transform="rotate(-23)"><path d="M0,-27.4A27.4,27.4 0 0 1 0,27.4" fill="none" stroke="${shade(br, .66)}" stroke-width="3.4"/><path d="M0,-27.4A27.4,27.4 0 0 1 0,27.4" fill="none" stroke="${br}" stroke-width="2.4"/><path d="M1,-26.4A26.4,26.4 0 0 1 24,-11" fill="none" stroke="${shade(br, 1.5)}" stroke-width=".8"/><path d="M0,-29V-22M0,22V29" stroke="${br}" stroke-width="1.8" stroke-linecap="round"/><circle cy="-29" r="1.8" fill="${ouro(P)}"/><circle cy="29" r="1.8" fill="${ouro(P)}"/></g></g>`;
}

/** Pracinha redonda com a rosa dos ventos em pedra. */
export function rosaDosVentos(x: number, y: number, P: Paleta, r = .92): string {
  P.registro?.push([x - r * .8, y - r * .8, x + r * .8, y + r * .8, 1]);
  const pedra = tom(P, '#E9E2D2', '#5C6592'), borda = tom(P, '#C3B69C', '#7C86B4'), az = azulTelha(P), ponta = (a: number, R: number, w: number, d: 1 | -1): P3[] => [[x, y, .022], [x + Math.cos(a) * R, y + Math.sin(a) * R, .022], [x + Math.cos(a + d * .4) * w, y + Math.sin(a + d * .4) * w, .022]], raios: P3[][] = [];
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; raios.push([[x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, .02], [x + Math.cos(a) * r * .94, y + Math.sin(a) * r * .94, .02]]); }
  const grandes = [0, 1, 2, 3].map(k => (k * Math.PI) / 2), medios = grandes.map(a => a + Math.PI / 4);
  return elipseChao(x, y, .012, r * 1.04, shade(borda, .8)) + elipseChao(x, y, .018, r, borda) + elipseChao(x, y, .02, r * .94, pedra) + riscos(raios, shade(borda, .86), .7) + elipseChao(x, y, .021, r * .78, shade(pedra, .94)) +
    folha(medios.map(a => ponta(a, r * .52, r * .2, 1)), shade(az, 1.1)) + folha(medios.map(a => ponta(a, r * .52, r * .2, -1)), shade(az, .82)) + folha(grandes.map(a => ponta(a, r * .76, r * .22, 1)), ouro(P)) + folha(grandes.map(a => ponta(a, r * .76, r * .22, -1)), shade(ouro(P), .74));
}

export function emEscala(x: number, y: number, s: number, svg: string): string {
  const g = iso(x, y, 0);
  return `<g transform="translate(${f1(g[0])} ${f1(g[1])}) scale(${s}) translate(${f1(-g[0])} ${f1(-g[1])})">${svg}</g>`;
}

/** Réplica da Estátua da Liberdade: pedestal de granito com loggia, túnica drapeada, coroa e tocha. */
export function estatuaLiberdade(x: number, y: number, P: Paleta): string {
  const m = marmore(P), ms = marmoreSombra(P), cobre = tom(P, '#74C2AB', '#4F9C88'), e = shade(cobre, .66), l = shade(cobre, 1.18), g = iso(x, y, 1.8), F = y + .4, X = x + .4;
  let o = sombraBloco(P, x - .5, y - .5, 1, 1, 1.8) + sombraRedonda(P, x, y, .2, 4) + box(x - .66, y - .66, 0, 1.32, 1.32, .14, ms) + box(x - .54, y - .54, .14, 1.08, 1.08, .14, m) + box(x - .4, y - .4, .28, .8, .8, 1.3, m) + cantaria('y', F + .001, x - .4, X, .28, .82, m, .18, .3) + cantaria('x', X + .001, y - .4, F, .28, .82, m, .18, .3);
  o += friso(x - .4, y - .4, .8, .8, .84, .06, .04, ms) + nicho('y', F + .002, [x - .28, x + .28, .96, 1.42], P, { prof: .09, parede: m, fundo: tom(P, '#8C7A62', '#FFE3A0') }) + nicho('x', X + .002, [y - .28, y + .28, .96, 1.42], P, { prof: .09, parede: m, fundo: tom(P, '#7C6C58', '#FFE3A0') }) + blocos([[x - .13, F - .02, .96, .05, .05, .46], [x + .08, F - .02, .96, .05, .05, .46]], m) + blocos([[X - .02, y - .13, .96, .05, .05, .46], [X - .02, y + .08, .96, .05, .05, .46]], m);
  o += cornija(x - .4, y - .4, .8, .8, 1.56, m, { alt: .08, sai: .08 }) + box(x - .3, y - .3, 1.64, .6, .6, .16, ms);
  if (P.noite) o += `<circle cx="${f1(g[0] + 11)}" cy="${f1(g[1] - 67)}" r="22" fill="${gradLuz('#FFD66B', .75)}"/>`;
  return o + `<g transform="translate(${f1(g[0])} ${f1(g[1])})">` +
    `<path d="M4.4,-38Q8.4,-44 9.4,-55" fill="none" stroke="${shade(cobre, .84)}" stroke-width="4.6" stroke-linecap="round"/><path d="M3.6,-38.6Q7.4,-44.6 8.6,-55" fill="none" stroke="${l}" stroke-width="1.2" stroke-linecap="round"/>` +
    `<path d="M-10,1L-8,-28Q-8,-38 -4.6,-40.4H4.6Q8,-38 8,-28L10,1Q0,4.6 -10,1z" fill="${gradCil(cobre, 1.3)}"/><path d="M-6.6,.6Q-6.8,-14 -3.4,-24M-2.6,1.8Q-3,-14 1,-26M1.8,2Q2,-12 3.8,-22M6,1Q6.2,-12 5.6,-24" fill="none" stroke="${e}" stroke-width="1" stroke-linecap="round"/><path d="M-7.8,-29Q-2,-21 8,-25L7.8,-30Q0,-25 -6.6,-35z" fill="${shade(cobre, .88)}"/><path d="M-7.6,-30Q-1,-23.4 7.8,-27" fill="none" stroke="${l}" stroke-width=".9" stroke-linecap="round"/>` +
    `<path d="M-5.6,-37Q-11,-32 -7.4,-27" fill="none" stroke="${cobre}" stroke-width="4" stroke-linecap="round"/><path d="M-11,-33.6l6.4,1.6v9l-6.4,-1.6z" fill="${e}"/><path d="M-11.8,-34l6.4,1.6v9l-6.4,-1.6z" fill="${l}"/><path d="M-10.6,-31l4,1M-10.6,-28.8l4,1" stroke="${e}" stroke-width=".7"/>` +
    `<path d="M-2,-41h4v3h-4z" fill="${e}"/><circle cy="-44.6" r="4.4" fill="${gradEsf(cobre, 1.25, .7)}"/><path d="M-4.4,-44.4q-.2,-5 4.4,-5t4.4,5q-1,-2.6 -4.4,-2.6t-4.4,2.6z" fill="${e}"/>` + [-66, -44, -22, 0, 22, 44, 66].map(a => `<path d="M-.8,-48.4L0,-57L.8,-48.4z" fill="${l}" transform="rotate(${a} 0 -46)"/>`).join('') + `<ellipse cy="-48.4" rx="4.6" ry="1.4" fill="${shade(cobre, .9)}"/>` +
    `<path d="M6.8,-58.6h5.4l-1.2,5h-3z" fill="${gradCil(ouro(P), 1.4)}"/><path d="M9.5,-59q-4.4,-4.4 -.6,-9.4q.4,2.4 1.6,2.6q-.4,-3 1.4,-5.2q3.4,7 .4,12z" fill="${P.noite ? '#FFC566' : '#F5B930'}"/><path d="M9.6,-59q-1.8,-2.4 .2,-5.4q2.2,2.6 1,5.4z" fill="#FFF1B8"/></g>`;
}

/** Obelisco egípcio com hieróglifos, ponta dourada e esferas nos cantos do pedestal. */
export function obelisco(x: number, y: number, P: Paleta): string {
  const m = marmore(P), ms = marmoreSombra(P), h = 2.9, b0 = .22, b1 = .125, z0 = .66, z1 = z0 + h, au = ouro(P), ap: P3 = [x, y, z1 + .34], r = (z: number) => b0 + ((b1 - b0) * (z - z0)) / h, glifos: P3[][] = [], glifosX: P3[][] = [];
  let o = sombraBloco(P, x - .3, y - .3, .6, .6, .7) + sombraBloco(P, x - .15, y - .15, .3, .3, 3.8) + box(x - .6, y - .6, 0, 1.2, 1.2, .12, ms) + box(x - .48, y - .48, .12, .96, .96, .12, m) + box(x - .32, y - .32, .24, .64, .64, .36, m) + box(x - .37, y - .37, .58, .74, .74, .08, ms) + folha([retY(y + .323, x - .2, x + .2, .3, .52)], au) + folha([retX(x + .323, y - .2, y + .2, .3, .52)], shade(au, .78)) + riscos([.36, .42, .47].map(k => [[x - .14, y + .325, k], [x + .14, y + .325, k]] as P3[]), shade(au, .6), .6);
  o += [[-.42, .42], [.42, -.42], [.42, .42]].map(([a, b]) => esfera(x + a, y + b, .32, 2.6, au)).join('');
  o += folha([[[x - b0, y + b0, z0], [x + b0, y + b0, z0], [x + b1, y + b1, z1], [x - b1, y + b1, z1]]], gradV(shade(m, 1.03), shade(m, .9))) + folha([[[x + b0, y - b0, z0], [x + b0, y + b0, z0], [x + b1, y + b1, z1], [x + b1, y - b1, z1]]], gradV(shade(ms, .92), shade(ms, .74)));
  for (let k = 0; k < 9; k++) { const z = z0 + .26 + k * .29, q = r(z), f = q + .002, w = q * .46, t = k % 4; const d = (u: number, v: number): [P3, P3] => [[x + u, y + f, z + v], [x + f, y - u, z + v]]; const lin = (...p: [number, number][]) => { glifos.push(p.map(([u, v]) => d(u, v)[0])); glifosX.push(p.map(([u, v]) => d(u, v)[1])); };
    if (t === 0) lin([-w, .02], [0, .12], [w, .02], [-w, .02]); else if (t === 1) { lin([-w, .03], [-w * .4, .08], [w * .3, .03], [w, .08]); lin([-w, -.03], [w, -.03]); } else if (t === 2) lin([0, -.04], [0, .12], [w * .8, .08], [0, .04]); else lin([-w * .7, 0], [w * .7, 0], [w * .7, .1], [-w * .7, .1], [-w * .7, 0]); }
  o += riscos(glifos, shade(m, .66), .8) + riscos(glifosX, shade(m, .5), .8) + folha([[[x - b1, y + b1, z1], [x + b1, y + b1, z1], ap]], shade(au, 1.08)) + folha([[[x + b1, y - b1, z1], [x + b1, y + b1, z1], ap]], shade(au, .72));
  return (P.noite ? clarao(x, y, z1 + .1, 20, 30, '#FFE3A0', .4) : '') + o;
}

/** Ruínas romanas: colunas quebradas, um tambor caído, capitel no chão e mato em volta. */
export function ruinas(P: Paleta): string {
  const m = tom(P, '#E9E4D8', '#9A9FC2'), s = shade(m, .84), quebrada = (x: number, y: number, h: number) => { const c = iso(x, y, .14 + h); return sombraRedonda(P, x, y, .15, h + .1) + box(x - .22, y - .22, 0, .44, .44, .08, s) + lateral(x, y, .08, .06, .2, m) + elipseChao(x, y, .14, .2, m) + lateral(x, y, .14, h, .15, m) + `<path d="M${f1(c[0] - 4)},${f1(c[1])}l1.6,-2.8l1.8,1.6l1.8,-2.4l2.8,3.6q-4,2.4 -8,0z" fill="${shade(m, 1.06)}"/>` + riscos([-.09, -.03, .03, .09].map(k => [[x + k, y + .15 - Math.abs(k) * .4, .18], [x + k, y + .15 - Math.abs(k) * .4, .1 + h]] as P3[]), shade(m, .76), .7); };
  return quebrada(10.85, 19.92, .82) + quebrada(11.42, 19.98, .42) + sombraBloco(P, 10.68, 20.12, .74, .24, .2) + cilindroDeitado(10.7, 20.24, .13, .7, .13, 'x', m, shade(m, 1.04), 3) + sombraBloco(P, 11.72, 19.76, .3, .3, .18) + box(11.72, 19.76, 0, .28, .28, .16, s) + box(11.68, 19.72, .16, .36, .36, .06, m) + pedras(10.45, 20.2, P, .5) + pedras(11.75, 20.32, P, .4) + riscos([[11.14, 20.02], [10.52, 19.9], [11.6, 20.28]].flatMap(([a, b]) => [[[a, b, 0], [a - .05, b, .16]], [[a, b, 0], [a + .01, b, .2]], [[a, b, 0], [a + .07, b, .14]]] as P3[][]), shade(P.arvore, 1.06), 1.1, ' stroke-linecap="round"');
}

/** Jardim clássico: dois canteiros quadrados cercados de sebe, com cascalho e flores em cruz. */
export const JARDINS: [number, number][] = [[6.5, 7.75], [8.66, 9.91]];
export function jardimClassico(P: Paleta): string {
  const y0 = 21.78, y1 = 23.92, cascalho = tom(P, '#EADFC6', '#565F8C'), e = .17;
  return JARDINS.map(([a, b]) => {
    const xm = (a + b) / 2, ym = (y0 + y1) / 2;
    return folha([retT(a, y0, b, y1, .012)], cascalho) + folha([retT(a + e + .1, y0 + e + .1, xm - .16, ym - .28, .014), retT(xm + .16, y0 + e + .1, b - e - .1, ym - .28, .014), retT(a + e + .1, ym + .28, xm - .16, y1 - e - .1, .014), retT(xm + .16, ym + .28, b - e - .1, y1 - e - .1, .014)], shade(P.grama, 1.06)) +
      sebe(a, y0, b - a, e, .3, P) + sebe(a, y0 + e, e, y1 - y0 - 2 * e, .3, P) + canteiro(a + e + .16, y0 + e + .16, .22, .5, P, Math.round(a * 9), [P.ch, P.branco]) + canteiro(xm + .22, y0 + e + .16, .22, .5, P, Math.round(a * 7), [P.ch, P.branco]) + canteiro(a + e + .16, ym + .34, .22, .5, P, Math.round(a * 5), [P.ch, P.branco]) + canteiro(xm + .22, ym + .34, .22, .5, P, Math.round(a * 3), [P.ch, P.branco]) + sebe(b - e, y0 + e, e, y1 - y0 - 2 * e, .3, P) + sebe(a, y1 - e, b - a, e, .3, P);
  }).join('');
}
export const topiarias = (P: Paleta) => JARDINS.map(([a, b]) => { const x = (a + b) / 2, y = 22.85; return sombraRedonda(P, x, y, .2, .9) + box(x - .17, y - .17, 0, .34, .34, .2, marmore(P)) + `<g transform="translate(0 -4.4)">${arvore(x, y, { ...P, sombras: [] }, .62, 'arbusto')}</g>`; }).join('');
